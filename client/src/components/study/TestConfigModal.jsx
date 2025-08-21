/* eslint-disable */
import React, { useState } from 'react';
import { Modal, Typography, Input, Select, Switch, Button, Row, Col } from 'antd';
import { Award, X } from 'lucide-react';
import '../../styles/components/TestConfigModal.css';

const { Title, Text } = Typography;
const { Option } = Select;

const TestConfigModal = ({ visible, onCancel, onStart, studySetTitle, maxQuestions, minQuestions = 1 }) => {
  // minQuestions luôn >= 2
  const minQ = Math.max(minQuestions, 2);
  const [config, setConfig] = useState({
    questionCount: Math.max(Math.min(20, maxQuestions || 20), minQ),
    answerWith: 'both',
    trueFalse: true,
    multipleChoice: true,
    matching: false,
    written: false,
  });

  const handleConfigChange = (key, value) => {
    if (key === 'questionCount') {
      // Chỉ cho phép nhập số hoặc rỗng, không ép min, chỉ ép max
      if (value === '' || /^\d+$/.test(value)) {
        let v = value;
        if (maxQuestions && Number(v) > maxQuestions) v = String(maxQuestions);
        setConfig((prev) => ({ ...prev, questionCount: v }));
      }
    } else {
      setConfig((prev) => ({ ...prev, [key]: value }));
    }
  };

  // Chỉ ép min khi nhấn bắt đầu, validate số lượng nhập
  const handleStart = () => {
    let v = Number(config.questionCount);
    if (config.questionCount === '' || isNaN(v)) {
      window?.message?.error?.('Please enter a valid number of questions!');
      return;
    }
    if (maxQuestions && v > maxQuestions) {
      window?.message?.error?.(`The maximum number of questions is ${maxQuestions}`);
      return;
    }
    if (v < minQ) {
      window?.message?.error?.(`The minimum number of questions is ${minQ}`);
      return;
    }
    onStart({ ...config, questionCount: v });
  };

  const getSelectedQuestionTypes = () => {
    const types = [];
    if (config.trueFalse) types.push('True/False');
    if (config.multipleChoice) types.push('Multiple Choice');
    if (config.matching) types.push('Matching');
    if (config.written) types.push('Written');
    return types;
  };

  const hasSelectedQuestionType = getSelectedQuestionTypes().length > 0;
  const isQuestionCountValid = config.questionCount !== '' && Number(config.questionCount) >= minQ;

  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={500}
      className="test-config-modal"
      closeIcon={<X size={20} />}
    >
      <div className="test-config-content">
        <div className="modal-header">
          <div className="header-icon">
            <Award size={24} />
          </div>
          <div className="header-text">
            <Text className="study-set-code">{studySetTitle}</Text>
            <Title level={3} className="modal-title">
              Test Settings
            </Title>
          </div>
        </div>

        <div className="config-sections">
          {/* Question Count */}
          <div className="config-section">
            <div className="section-header">
              <Text className="section-label">
                Questions
                {maxQuestions ? ` (max ${maxQuestions}` : ''}
                {minQuestions > 1 ? `, min ${minQuestions}` : ''}
                {maxQuestions ? ')' : ''}
              </Text>
            </div>
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={config.questionCount}
              onChange={(e) => handleConfigChange('questionCount', e.target.value)}
              className="question-count-input text-background"
              size="large"
              autoComplete="off"
            />
          </div>

          {/* Answer With */}
          <div className="config-section">
            <div className="section-header">
              <Text className="section-label">Answer with</Text>
            </div>
            <Select
              value={config.answerWith}
              onChange={(value) => handleConfigChange('answerWith', value)}
              className="answer-with-select"
              dropdownClassName="test-config-modal-dropdown"
              size="large"
            >
              <Option value="terms">Terms</Option>
              <Option value="definitions">Definitions</Option>
              <Option value="both">Both</Option>
            </Select>
          </div>

          {/* Question Types */}
          <div className="question-types-section">
            <Row gutter={[0, 16]}>
              <Col span={24}>
                <div className="question-type-item">
                  <Text className="question-type-label">True/False</Text>
                  <Switch
                    checked={config.trueFalse}
                    onChange={(checked) => handleConfigChange('trueFalse', checked)}
                    className="question-type-switch"
                  />
                </div>
              </Col>

              <Col span={24}>
                <div className="question-type-item">
                  <Text className="question-type-label">Multiple Choice</Text>
                  <Switch
                    checked={config.multipleChoice}
                    onChange={(checked) => handleConfigChange('multipleChoice', checked)}
                    className="question-type-switch"
                  />
                </div>
              </Col>

              <Col span={24}>
                <div className="question-type-item">
                  <Text className="question-type-label">Matching</Text>
                  <Switch
                    checked={config.matching}
                    onChange={(checked) => handleConfigChange('matching', checked)}
                    className="question-type-switch"
                  />
                </div>
              </Col>

              <Col span={24}>
                <div className="question-type-item">
                  <Text className="question-type-label">Written</Text>
                  <Switch
                    checked={config.written}
                    onChange={(checked) => handleConfigChange('written', checked)}
                    className="question-type-switch"
                  />
                </div>
              </Col>
            </Row>
          </div>
        </div>

        <div className="modal-footer">
          <Button
            type="primary"
            size="large"
            onClick={handleStart}
            disabled={!hasSelectedQuestionType || !isQuestionCountValid}
            className="start-test-button"
            block
          >
            Start Test
          </Button>

          {!hasSelectedQuestionType && (
            <Text type="secondary" className="warning-text">
              Please select at least one question type
            </Text>
          )}
          {config.questionCount !== '' && Number(config.questionCount) < minQ && (
            <Text type="secondary" className="warning-text">
              Minimum number of questions is {minQ}
            </Text>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default TestConfigModal;
