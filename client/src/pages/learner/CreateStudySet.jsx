/* eslint-disable */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Typography, Form, Input, Button, Switch, Tag, Card, Row, Col, Tooltip, message } from 'antd';
import { Plus, Trash2, VolumeX, Volume2, Save, ArrowLeft, PlusCircle, Lock } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { createStudySet, fetchStudySetDetail } from '@/redux/slices/studySetSlice';
import '@/styles/pages/learner/CreateStudySet.css';
import BulkImportModal from '@/components/study/BulkImportModal';

// react-beautiful-dnd imports
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

const { Title, Text, Paragraph } = Typography;
const { TextArea, Password } = Input;

export default function CreateStudySet() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const [flashcards, setFlashcards] = useState([
    { id: '1', term: '', definition: '' },
    { id: '2', term: '', definition: '' },
  ]);
  const [isPublic, setIsPublic] = useState(true);
  const [hasPassword, setHasPassword] = useState(false);
  const [tags, setTags] = useState([]);
  const [inputVisible, setInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const { loading, error } = useSelector((state) => state.studySet);
  const [bulkImportVisible, setBulkImportVisible] = useState(false);

  // Drag & Drop handler
  const onDragEnd = (result) => {
    if (!result.destination) return;
    const src = result.source.index;
    const dest = result.destination.index;
    if (src === dest) return;
    const arr = Array.from(flashcards);
    const [moved] = arr.splice(src, 1);
    arr.splice(dest, 0, moved);
    setFlashcards(arr);
  };

  const handleSwapCards = () => {
    setFlashcards((cards) =>
      cards.map((card) => ({
        id: card.id,
        term: card.definition,
        definition: card.term,
      })),
    );
  };

  const handleAddCard = () => {
    setFlashcards((cards) => [...cards, { id: String(cards.length + 1), term: '', definition: '' }]);
  };

  const handleRemoveCard = (id) => {
    if (flashcards.length <= 2) {
      message.warning('Study sets must have at least 2 cards');
      return;
    }
    setFlashcards((cards) => cards.filter((c) => c.id !== id));
  };

  const handleCardChange = (id, field, value) => {
    setFlashcards((cards) => cards.map((card) => (card.id === id ? { ...card, [field]: value } : card)));
  };

  const handleAddTag = () => {
    if (inputValue.trim() && !tags.includes(inputValue.trim())) {
      setTags((prev) => [...prev, inputValue.trim()]);
    }
    setInputValue('');
    setInputVisible(false);
  };

  const handleRemoveTag = (tag) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const validateForm = () => {
    if (!form.getFieldValue('title')?.trim()) {
      message.error('Please enter a title for your study set');
      return false;
    }
    if (isPublic && hasPassword && !form.getFieldValue('password')?.trim()) {
      message.error('Please enter a password for your public study set');
      return false;
    }
    const empty = flashcards.filter((c) => !(c.term || '').trim() || !(c.definition || '').trim());
    if (empty.length) {
      message.error('Please fill in all flashcard terms and definitions');
      return false;
    }
    return true;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const data = {
      title: form.getFieldValue('title'),
      description: form.getFieldValue('description'),
      isPublic,
      password: hasPassword ? form.getFieldValue('password') : null,
      tags,
      flashcards,
    };

    dispatch(createStudySet(data))
      .unwrap()
      .then(async (result) => {
        message.success('Study set created successfully!');
        // Polling until detail ready
        const MAX = 5;
        let attempts = 0,
          ready = false;
        while (attempts < MAX && !ready) {
          try {
            const resp = await dispatch(fetchStudySetDetail(result.studySet._id)).unwrap();
            if (resp) ready = true;
          } catch {
            attempts++;
            await new Promise((r) => setTimeout(r, 1000));
          }
        }
        if (ready) navigate(`/sets/${result.studySet._id}`);
        else message.error('Failed to load study set. Please try again.');
      })
      .catch((err) => {
        message.error(err || 'Failed to create study set');
      });
  };

  const handleBulkImport = (importedCards) => {
    setFlashcards((currentCards) => {
      // Kiểm tra thẻ cuối cùng có data hay không
      const lastCard = currentCards[currentCards.length - 1];
      const lastCardHasData = lastCard.term.trim() || lastCard.definition.trim();

      // Nếu thẻ cuối cùng có data rồi, tạo thẻ mới cho tất cả
      if (lastCardHasData) {
        const newCards = importedCards.map((card) => ({
          id: `bulk-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          term: card.term || '',
          definition: card.definition || '',
        }));
        return [...currentCards, ...newCards];
      }

      // Nếu thẻ cuối cùng trống, tìm các thẻ trống liên tiếp từ cuối
      let fillableEmptyCards = 0;
      for (let i = currentCards.length - 1; i >= 0; i--) {
        const card = currentCards[i];
        if (!card.term.trim() && !card.definition.trim()) {
          fillableEmptyCards++;
        } else {
          break; // Gặp thẻ có data thì dừng
        }
      }

      // Tạo bản sao của danh sách thẻ hiện tại
      const updatedCards = [...currentCards];

      // Điền dữ liệu vào các thẻ trống đầu tiên
      const cardsToFill = Math.min(importedCards.length, fillableEmptyCards);
      const startIndex = currentCards.length - fillableEmptyCards;

      for (let i = 0; i < cardsToFill; i++) {
        const targetIndex = startIndex + i;
        updatedCards[targetIndex] = {
          ...updatedCards[targetIndex],
          term: importedCards[i].term || '',
          definition: importedCards[i].definition || '',
        };
      }

      // Xóa các thẻ trống không được sử dụng
      const emptyCardsToRemove = fillableEmptyCards - cardsToFill;
      if (emptyCardsToRemove > 0) {
        // Xóa từ cuối lên
        updatedCards.splice(updatedCards.length - emptyCardsToRemove, emptyCardsToRemove);
      }

      // Tạo thẻ mới cho dữ liệu còn lại (nếu import nhiều hơn thẻ trống)
      const remainingImportedCards = importedCards.slice(cardsToFill);
      const newCards = remainingImportedCards.map((card) => ({
        id: `bulk-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        term: card.term || '',
        definition: card.definition || '',
      }));

      return [...updatedCards, ...newCards];
    });

    setBulkImportVisible(false);
  };

  return (
    <div className="create-study-set-container">
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div className="page-header">
        <Button icon={<ArrowLeft size={16} />} onClick={() => navigate(-1)} className="back-button">
          Back
        </Button>
        <Title level={2}>Create a new study set</Title>
      </div>

      <Form form={form} layout="vertical" className="study-set-form" onFinish={handleSubmit}>
        {/* Section: Title & Description */}
        <Card className="form-section">
          <Row gutter={24}>
            <Col xs={24} md={16}>
              <Form.Item name="title" label="Title" rules={[{ required: true, message: 'Please enter a title' }]}>
                <Input placeholder="Enter a title" maxLength={100} />
              </Form.Item>
              <Form.Item name="description" label="Description">
                <TextArea placeholder="Add a description..." rows={4} maxLength={500} />
              </Form.Item>
              {/* Tags */}
              <div className="tags-container">
                <Text strong>Tags</Text>
                <Paragraph type="secondary" className="tag-help-text">
                  Add tags to help others find your study set
                </Paragraph>
                <div className="tags-input">
                  <div className="tags-input my-tag-input">
                    {tags.map((tag) => (
                      <Tag key={tag} closable onClose={() => handleRemoveTag(tag)} className="my-tag">
                        {tag}
                      </Tag>
                    ))}
                  </div>
                  {inputVisible ? (
                    <Input
                      size="small"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onBlur={handleAddTag}
                      onPressEnter={handleAddTag}
                      autoFocus
                      className="tag-input"
                    />
                  ) : (
                    <Tag onClick={() => setInputVisible(true)} className="add-tag-button">
                      <Plus size={14} /> Add tag
                    </Tag>
                  )}
                </div>
              </div>
            </Col>
            {/* Section: Visibility & Password */}
            <Col xs={24} md={8}>
              <div className="set-options">
                <div className="option-item">
                  <div className="option-label">
                    <Text strong>Visibility</Text>
                    <Paragraph type="secondary">Who can see this study set?</Paragraph>
                  </div>
                  <Switch checked={isPublic} onChange={setIsPublic} checkedChildren="Public" unCheckedChildren="Private" />
                </div>
                {isPublic && (
                  <div className="option-item">
                    <div className="option-label">
                      <Text strong>Password Protection</Text>
                      <Paragraph type="secondary">Restrict access with a password</Paragraph>
                    </div>
                    <div className="password-protection">
                      <Switch checked={hasPassword} onChange={setHasPassword} checkedChildren={<Lock size={12} />} />
                      {hasPassword && (
                        <Form.Item
                          name="password"
                          className="password-input"
                          rules={[
                            { required: true, message: 'Please enter a password' },
                            { min: 6, message: 'At least 6 characters' },
                          ]}
                        >
                          <Password placeholder="Password" />
                        </Form.Item>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Col>
          </Row>
        </Card>

        {/* Flashcards Header */}
        <div className="flashcards-header" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Title level={3} style={{ marginBottom: 0 }}>
            Flashcards ({flashcards.length})
          </Title>
          <Text type="secondary">A study set needs ≥2 cards</Text>
          <Button onClick={handleSwapCards} style={{ marginLeft: 'auto' }}>
            Swap Term & Definition
          </Button>
          <div>
            <Button onClick={() => setBulkImportVisible(true)} className="bulk-import-button">
              Import Cards
            </Button>
          </div>
        </div>

        {/* Drag & Drop */}
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="flashcards">
            {(provided) => (
              <div className="flashcards-container" ref={provided.innerRef} {...provided.droppableProps}>
                {flashcards.map((card, idx) => (
                  <Draggable key={card.id} draggableId={card.id} index={idx}>
                    {(prov, snap) => (
                      <div
                        ref={prov.innerRef}
                        {...prov.draggableProps}
                        {...prov.dragHandleProps}
                        style={{
                          marginBottom: 8,
                          ...prov.draggableProps.style,
                        }}
                      >
                        <Card
                          className="flashcard-edit-card"
                          style={{
                            background: snap.isDragging ? '#fafafa' : undefined,
                          }}
                        >
                          <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="card-index">{idx + 1}</span>
                            <Button
                              icon={<Trash2 size={16} />}
                              danger
                              onClick={() => handleRemoveCard(card.id)}
                              className="delete-card-button"
                              styles={{ justifyContent: 'end' }}
                            />
                          </div>
                          <div className="card-inputs card-customs">
                            <div className="term-side">
                              <Text strong>Term</Text>
                              <Input
                                placeholder="Enter term"
                                value={card.term}
                                onChange={(e) => handleCardChange(card.id, 'term', e.target.value)}
                                className="term-input"
                              />
                            </div>
                            <div className="definition-side">
                              <Text strong>Definition</Text>
                              <Input
                                placeholder="Enter definition"
                                value={card.definition}
                                onChange={(e) => handleCardChange(card.id, 'definition', e.target.value)}
                                className="definition-input"
                              />
                            </div>
                          </div>
                        </Card>
                      </div>
                    )}
                  </Draggable>
                ))}

                {provided.placeholder}

                <Button onClick={handleAddCard} icon={<PlusCircle size={16} />} className="add-card-button" block>
                  Add Card
                </Button>
              </div>
            )}
          </Droppable>
        </DragDropContext>

        {/* Form Actions */}
        <div className="form-actions">
          <Button onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="primary" htmlType="submit" icon={<Save size={16} />}>
            Create Study Set
          </Button>
        </div>
      </Form>

      <BulkImportModal
        visible={bulkImportVisible}
        onCancel={() => setBulkImportVisible(false)}
        onImport={handleBulkImport}
      />
    </div>
  );
}
