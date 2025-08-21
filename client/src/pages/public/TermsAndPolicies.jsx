/* eslint-disable */

import React, { useEffect, useState } from 'react';
import { Typography, Tabs, Card, Menu } from 'antd';
import { Shield, FileText, UserCheck } from 'lucide-react';
import StaticPageAPI from '@/apis/auth/staticPage';

const { Title, Paragraph } = Typography;
const { TabPane } = Tabs;

const CATEGORY_CONFIG = [
  {
    key: 'terms',
    label: (
      <span>
        <FileText size={16} /> Terms of Service
      </span>
    ),
  },
  {
    key: 'privacy',
    label: (
      <span>
        <Shield size={16} /> Privacy Policy
      </span>
    ),
  },
  {
    key: 'security',
    label: (
      <span>
        <UserCheck size={16} /> Security
      </span>
    ),
  },
];

function TermsAndPolicies() {
  const [activeCategory, setActiveCategory] = useState('terms');
  const [activePolicy, setActivePolicy] = useState(null);
  const [policiesByCategory, setPoliciesByCategory] = useState([]);

  async function fetchPoliciesByCategory(category) {
    try {
      const res = await StaticPageAPI.getPagesByCategory(category);
      return res.result;
    } catch (error) {
      console.error(error);
      return [];
    }
  }

  useEffect(() => {
    fetchPoliciesByCategory(activeCategory).then((pages) => {
      setPoliciesByCategory(pages);
      setActivePolicy(pages[0]?._id || null);
    });
  }, [activeCategory]);

  return (
    <div className="terms-policies-container">
      {/* <div className="terms-header">
        <Title level={1}>Terms & Policies</Title>
        <Paragraph>Our commitment to transparency and user protection</Paragraph>
      </div> */}

      <Tabs activeKey={activeCategory} onChange={setActiveCategory}>
        {CATEGORY_CONFIG.map((category) => (
          <TabPane tab={category.label} key={category.key} />
        ))}
      </Tabs>

      <div style={{ display: 'flex' }}>
        <Menu
          mode="inline"
          selectedKeys={activePolicy ? [activePolicy] : []}
          style={{ width: 250 }}
          onClick={({ key }) => setActivePolicy(key)}
        >
          {policiesByCategory.length === 0 ? (
            <Menu.Item disabled key="no-policy">
              No policy found
            </Menu.Item>
          ) : (
            policiesByCategory.map((policy) => <Menu.Item key={policy._id}>{policy.title}</Menu.Item>)
          )}
        </Menu>

        <Card style={{ flex: 1, marginLeft: 24 }}>
          {policiesByCategory.length === 0 ? (
            <div style={{ color: '#888' }}>No content</div>
          ) : (
            policiesByCategory
              .filter((p) => p._id === activePolicy)
              .map((policy) => (
                <div key={policy._id}>
                  {/* <Title level={4}>{policy.title}</Title> */}
                  <div dangerouslySetInnerHTML={{ __html: policy.contentHtml }} />
                </div>
              ))
          )}
        </Card>
      </div>
    </div>
  );
}

export default TermsAndPolicies;
