/* eslint-disable */
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, Typography, Row, Col, Card, Flex, Divider, Space } from 'antd';
import { BookOpen, Brain, Award, Users, BookMarked, ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { useAuth } from '@/contexts/AuthContext';
import '@/styles/pages/public/Home.css';

const { Title, Text, Paragraph } = Typography;

const Home = () => {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    gsap.from('.hero-section', { opacity: 0, y: -50, duration: 1 });
    gsap.from('.features-section', { opacity: 0, x: -50, duration: 1, delay: 0.5 });
    gsap.from('.study-modes-section', { opacity: 0, x: 50, duration: 1, delay: 1 });
    gsap.from('.cta-section', { opacity: 0, scale: 0.8, duration: 1, delay: 1.5 });
    gsap.from('.testimonials-section', { opacity: 0, y: 50, duration: 1, delay: 2 });
  }, []);

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <Title className="hero-title">Study smarter, not harder</Title>
          <Paragraph className="hero-description">
            Create, share, and study flashcards for free. Join millions of students using Quizzy to ace their exams.
          </Paragraph>
          <Space size="middle">
            <Button type="primary" size="large" className="get-started-btn">
              <Link to={isAuthenticated ? '/dashboard' : '/login'}>Get Started</Link>
            </Button>
            <Button size="large" className="explore-btn">
              <Link to="">Explore</Link>
            </Button>
          </Space>
        </div>
        <div className="hero-image">
          <img
            src="https://images.pexels.com/photos/5428003/pexels-photo-5428003.jpeg?auto=compress&cs=tinysrgb&h=750&w=1260"
            alt="Student studying with flashcards"
          />
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <Title level={2} className="section-title">
          Why choose Quizzy?
        </Title>
        <Row gutter={[32, 32]} className="feature-cards">
          <Col xs={24} sm={12} lg={8}>
            <Card className="feature-card">
              <BookOpen size={48} className="feature-icon" />
              <Title level={3}>Flashcards</Title>
              <Paragraph>
                Create and study flashcards to master any subject. Add text, images, and audio to make learning engaging.
              </Paragraph>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card className="feature-card">
              <Brain size={48} className="feature-icon" />
              <Title level={3}>Smart Study</Title>
              <Paragraph>
                Our intelligent algorithm focuses on what you need to learn, optimizing your study time and retention.
              </Paragraph>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card className="feature-card">
              <Users size={48} className="feature-icon" />
              <Title level={3}>Collaborate</Title>
              <Paragraph>Study together with classmates. Share, edit, and learn from each other's flashcard sets.</Paragraph>
            </Card>
          </Col>
        </Row>
      </section>

      {/* Study Modes Section */}
      <section className="study-modes-section">
        <Title level={2} className="section-title">
          Multiple ways to study
        </Title>
        <Paragraph className="section-description">
          Different subjects require different approaches. Choose from multiple study modes to find what works best for you.
        </Paragraph>

        <Row gutter={[32, 32]} className="study-mode-cards">
          <Col xs={24} md={12}>
            <Card className="study-mode-card">
              <Flex align="center" gap="middle">
                <BookMarked size={32} className="mode-icon" />
                <div>
                  <Title level={4}>Flashcards</Title>
                  <Paragraph>The classic way to study. Flip through digital cards just like physical flashcards.</Paragraph>
                </div>
              </Flex>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card className="study-mode-card">
              <Flex align="center" gap="middle">
                <Brain size={32} className="mode-icon" />
                <div>
                  <Title level={4}>Learn</Title>
                  <Paragraph>Adaptive learning mode that focuses on terms you need to practice most.</Paragraph>
                </div>
              </Flex>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card className="study-mode-card">
              <Flex align="center" gap="middle">
                <Award size={32} className="mode-icon" />
                <div>
                  <Title level={4}>Test</Title>
                  <Paragraph>Quiz yourself with multiple choice, written, and true/false questions.</Paragraph>
                </div>
              </Flex>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card className="study-mode-card">
              <Flex align="center" gap="middle">
                <Users size={32} className="mode-icon" />
                <div>
                  <Title level={4}>Match</Title>
                  <Paragraph>Race against the clock to match terms with their definitions.</Paragraph>
                </div>
              </Flex>
            </Card>
          </Col>
        </Row>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <Title level={2}>Ready to start studying smarter?</Title>
          <Paragraph>Join millions of students who are acing their classes with Quizzy.</Paragraph>
          <Button type="primary" size="large" className="cta-button">
            <Link to={isAuthenticated ? '/dashboard' : '/register'}>
              <span className="supcontent">
                Get Started for Free <ArrowRight size={16} />
              </span>
            </Link>
          </Button>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <Title level={2} className="section-title">
          What our users say
        </Title>
        <Row gutter={[32, 32]} className="testimonial-cards">
          <Col xs={24} md={8}>
            <Card className="testimonial-card">
              <Paragraph className="testimonial-text">
                "Quizzy helped me ace my final exams. The variety of study modes kept me engaged and the spaced repetition
                really improved my recall."
              </Paragraph>
              <Divider />
              <Flex align="center">
                <div className="testimonial-avatar">
                  <img
                    src="https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&h=130"
                    alt="Sarah J."
                  />
                </div>
                <div>
                  <Text strong>Sarah J.</Text>
                  <Text type="secondary">Medical Student</Text>
                </div>
              </Flex>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="testimonial-card">
              <Paragraph className="testimonial-text">
                "As a teacher, I love that I can create custom study sets for my students. It's easy to use and has
                dramatically improved class performance."
              </Paragraph>
              <Divider />
              <Flex align="center">
                <div className="testimonial-avatar">
                  <img
                    src="https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&h=130"
                    alt="Mark T."
                  />
                </div>
                <div>
                  <Text strong>Mark T.</Text>
                  <Text type="secondary">High School Teacher</Text>
                </div>
              </Flex>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="testimonial-card">
              <Paragraph className="testimonial-text">
                "The collaborative features helped our study group stay organized. We could all contribute to the same set of
                flashcards and quiz each other remotely."
              </Paragraph>
              <Divider />
              <Flex align="center">
                <div className="testimonial-avatar">
                  <img
                    src="https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&h=130"
                    alt="Priya K."
                  />
                </div>
                <div>
                  <Text strong>Priya K.</Text>
                  <Text type="secondary">College Student</Text>
                </div>
              </Flex>
            </Card>
          </Col>
        </Row>
      </section>
    </div>
  );
};

export default Home;
