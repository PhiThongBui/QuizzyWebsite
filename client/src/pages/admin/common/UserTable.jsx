/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { Table, Tag, Space, Button, Switch, message, Popconfirm, Avatar } from 'antd';
import { DeleteOutlined, EyeOutlined, EditOutlined, UserOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { changeStatusUsers, updateUserStatusOptimistic, revertUserStatusUpdate } from '@/redux/slices/adminSlice';
import EditUserModal from './EditUserModal';
import moment from 'moment';
import { apiDeleteUser, apiUpdateRoleOfManage } from '@/apis/admin/admin';

const UserTable = ({ users, loading, pagination, onPageChange }) => {
  const dispatch = useDispatch();
  const { isUpdatingStatus, updatingUserId, error, successMessage } = useSelector((state) => state.admin);

  const [userData, setUserData] = useState([]);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const handleSaveUser = async (editedUser) => {
    try {
      console.log('Updating user role:', {
        userId: editedUser.id,
        newRole: editedUser.role,
      });

      // Gọi API update role
      const result = await apiUpdateRoleOfManage(editedUser.id, editedUser.role);

      console.log('API Response:', result);

      if (result?.data?.code === 200) {
        // Cập nhật userData local
        const newData = userData.map((user) => {
          if (user.key === editedUser.key) {
            return { ...user, role: editedUser.role };
          }
          return user;
        });

        setUserData(newData);
        setEditModalVisible(false);
        message.success(result.data.message || `User role updated successfully to ${editedUser.role}`);
      } else {
        throw new Error(result?.data?.message || 'Unknown error occurred');
      }
    } catch (error) {
      console.error('Update role error:', error);

      // Xử lý các loại lỗi khác nhau
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update role';

      message.error('Failed to update role: ' + errorMessage);
    }
  };

  const [deletingUserId, setDeletingUserId] = useState(null);

  const actionColumn = {
    title: 'Actions',
    key: 'actions',
    width: 150,
    render: (_, record) => {
      const canEdit = ['support', 'content'].includes(record.role);
      const canDelete = record.role !== 'admin';
      const isDeleting = deletingUserId === record.id;

      return (
        <Space size="middle">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewUser(record)}
            size="small"
            title="View user"
            disabled={isDeleting}
          />

          {/* Chỉ hiển thị Edit cho support và content */}
          {canEdit && (
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEditUser(record)}
              size="small"
              title="Edit user role"
              disabled={isDeleting}
            />
          )}

          {/* Delete button */}
          {canDelete && (
            <Popconfirm
              title={
                <div>
                  <p>Are you sure you want to delete this user?</p>
                  <p>
                    <strong>Name:</strong> {record.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {record.email}
                  </p>
                  <p>
                    <strong>Role:</strong> {record.role}
                  </p>
                </div>
              }
              onConfirm={() => handleDeleteUser(record)}
              okText="Yes, Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
              disabled={isDeleting}
            >
              <Button
                type="link"
                icon={<DeleteOutlined />}
                danger
                size="small"
                title="Delete user"
                loading={isDeleting}
                disabled={isDeleting}
              />
            </Popconfirm>
          )}
        </Space>
      );
    },
  };

  // Tính tuổi từ date of birth
  const calculateAge = (dob) => {
    if (!dob) return null;
    return moment().diff(moment(dob), 'years');
  };

  useEffect(() => {
    if (users && users.length > 0) {
      const formattedData = users.map((user) => ({
        key: user._id || user.id, // Sử dụng _id từ MongoDB
        id: user._id || user.id,
        name: user.username || user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        age: user.age || calculateAge(user.dob),
        address: user.bio || 'N/A',
        loginType: user.loginType,
        isEmailVerified: user.isEmailVerified,
        profilePicture: user.profilePicture || user.avatar,
        dob: user.dob,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        // active: user.status, // Giữ nguyên active boolean
      }));

      setUserData(formattedData);
    } else {
      setUserData([]);
    }
  }, [users]);

  // Xử lý thông báo từ Redux
  useEffect(() => {
    if (successMessage) {
      message.success(successMessage);
      // Clear message sau khi hiển thị
      setTimeout(() => {
        dispatch({ type: 'admin/clearSuccessMessage' });
      }, 100);
    }
  }, [successMessage, dispatch]);

  useEffect(() => {
    if (error) {
      message.error(error.message || 'An error occurred');
      // Clear error sau khi hiển thị
      setTimeout(() => {
        dispatch({ type: 'admin/clearError' });
      }, 100);
    }
  }, [error, dispatch]);

  const handleStatusChange = async (checked, record) => {
    const newStatus = checked ? 'active' : 'inactive';
    const userId = record.id;
    const previousStatus = record.active;

    try {
      // Optimistic update - cập nhật UI ngay lập tức
      dispatch(
        updateUserStatusOptimistic({
          userId,
          typeactive: checked,
        }),
      );

      // Cập nhật local state để UI phản hồi ngay
      const newData = userData.map((user) => {
        if (user.key === record.key) {
          return { ...user, status: newStatus, active: checked };
        }
        return user;
      });
      setUserData(newData);

      // Gọi API để cập nhật trên server
      const result = await dispatch(
        changeStatusUsers({
          userId,
          typeactive: newStatus,
        }),
      ).unwrap();

      // Nếu API thành công, cập nhật lại userData với data từ server
      if (result.user) {
        const updatedData = userData.map((user) => {
          if (user.key === record.key) {
            return {
              ...user,
              status: result.user.active ? 'active' : 'inactive',
              active: result.user.active,
              updatedAt: result.user.updatedAt,
            };
          }
          return user;
        });
        setUserData(updatedData);
      }
    } catch (error) {
      // Nếu API thất bại, revert lại trạng thái cũ
      dispatch(
        revertUserStatusUpdate({
          userId,
          previousStatus,
        }),
      );

      const revertedData = userData.map((user) => {
        if (user.key === record.key) {
          return {
            ...user,
            status: previousStatus ? 'active' : 'inactive',
            active: previousStatus,
          };
        }
        return user;
      });
      setUserData(revertedData);

      console.error('Failed to update user status:', error);
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.role === 'admin') {
      message.error('Cannot delete admin user');
      return;
    }

    setDeletingUserId(user.id);

    try {
      const result = await apiDeleteUser(user.id);

      if (result?.data?.code === 200) {
        // Xóa user khỏi local state
        const newData = userData.filter((item) => item.key !== user.key);
        setUserData(newData);

        message.success(result.data.message || `User ${user.name} deleted successfully`);
      } else {
        throw new Error(result?.data?.message || 'Delete failed');
      }
    } catch (error) {
      console.error('Delete user error:', error);

      let errorMessage = 'Failed to delete user';

      if (error.response) {
        errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = 'Network error: No response from server';
      } else {
        errorMessage = error.message || 'Unknown error occurred';
      }

      message.error(errorMessage);
    } finally {
      setDeletingUserId(null);
    }
  };

  const handleEditUser = (user) => {
    setCurrentUser(user);
    setEditModalVisible(true);
  };

  // const handleSaveUser = (editedUser) => {
  //   const newData = userData.map((user) => {
  //     if (user.key === editedUser.key) {
  //       return editedUser;
  //     }
  //     return user;
  //   });

  //   setUserData(newData);
  //   setEditModalVisible(false);
  //   message.success(`User ${editedUser.name} updated successfully`);
  // };

  const handleCancelEdit = () => {
    setEditModalVisible(false);
    setCurrentUser(null);
  };

  const columns = [
    {
      title: 'Avatar',
      dataIndex: 'profilePicture',
      key: 'avatar',
      width: 80,
      render: (profilePicture) => <Avatar src={profilePicture} icon={<UserOutlined />} size={40} />,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.isEmailVerified ? (
              <Tag color="green" size="small">
                Verified
              </Tag>
            ) : (
              <Tag color="orange" size="small">
                Unverified
              </Tag>
            )}
          </div>
        </div>
      ),
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true,
    },
    {
      title: 'Age',
      dataIndex: 'age',
      key: 'age',
      width: 80,
      render: (age) => <span>{age !== null && age !== undefined ? age : 'N/A'}</span>,
      sorter: (a, b) => {
        const ageA = a.age || 0;
        const ageB = b.age || 0;
        return ageA - ageB;
      },
    },
    {
      title: 'Bio',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: 'Status',
      key: 'status',
      dataIndex: 'status',
      width: 120,
      render: (status, record) => (
        <Switch
          checkedChildren="Active"
          unCheckedChildren="Inactive"
          checked={status === 'active'}
          loading={isUpdatingStatus && updatingUserId === record.id}
          onChange={(checked) => handleStatusChange(checked, record)}
          size="small"
          disabled={record.role === 'admin'} // Không cho phép thay đổi status của admin
        />
      ),
    },
    {
      title: 'Role',
      key: 'role',
      dataIndex: 'role',
      width: 100,
      render: (role) => {
        let color;
        switch (role) {
          case 'admin':
            color = 'purple';
            break;
          case 'content':
            color = 'green';
            break;
          case 'learner':
            color = 'blue';
            break;
          case 'support':
            color = 'red';
            break;
          default:
            color = 'default';
        }
        return <Tag color={color}>{role.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Joined',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (createdAt) => <div style={{ fontSize: '12px' }}>{moment(createdAt).format('DD/MM/YYYY')}</div>,
      sorter: (a, b) => moment(a.createdAt).unix() - moment(b.createdAt).unix(),
    },
    actionColumn, // Thêm vào cuối
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={userData}
        loading={loading}
        pagination={{
          current: pagination?.currentPage || 1,
          total: pagination?.totalUsers || 0,
          pageSize: pagination?.usersPerPage || 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} users`,
          onChange: onPageChange,
          onShowSizeChange: onPageChange,
        }}
        scroll={{ x: 1200 }}
        size="middle"
      />

      <EditUserModal open={editModalVisible} onCancel={handleCancelEdit} onSave={handleSaveUser} userData={currentUser} />
    </>
  );
};

export default UserTable;
