import {
    useCreateTag,
    useDeleteTag,
    useGetTagsWithTasks,
    useUpdateTag,
} from '@/hooks/api/useTag';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Plus, Trash } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { ConfirmModal } from '@/components/ui/Modal/ConfirmModal/ConfirmModal';
import { toast } from 'sonner';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { LabelColorModal } from '@/components/ui/Modal/LabelColorModal/LabelColorModal';
import { TagSchema, type TagData } from '@timedo/shared/src/schemas/tagsSchema';
import type { TagWithTasks } from '@/api/tag/tag.api';
import { PRESET_COLORS } from '@/data/labelColorData';
import { EmptyIntro } from '@/components/ui/EmptyIntro/EmptyIntro';
import { PageHeader } from '@/components/ui/PageHeader/PageHeader';
import { ProgressTable } from '@/components/ui/ProgressTable/ProgressTable';
import styles from './TagsView.module.scss';

export const TagsView = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [deletingTagId, setDeletingTagId] = useState<string | null>(null);
    const [editingTag, setEditingTag] = useState<TagWithTasks | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const { data: tags, isPending } = useGetTagsWithTasks();
    const { mutate: deleteTag, isPending: isDeleting } = useDeleteTag();
    const { mutate: updateTag } = useUpdateTag();
    const { mutate: createTag } = useCreateTag();
    const isEmpty = tags?.length === 0;

    const handleShowEditModal = (tag: TagWithTasks) => setEditingTag(tag);
    const handleHideEditModal = () => setEditingTag(null);
    const handleShowDeleteModal = (tagId: string) => setDeletingTagId(tagId);
    const handleHideDeleteModal = () => setDeletingTagId(null);
    const handleShowCreateModal = () => setShowCreateModal(true);
    const handleHideCreateModal = () => setShowCreateModal(false);
    const handleTagClick = (tagId: string) =>
        navigate({ to: '/dashboard/tasks', search: { tag: tagId } });

    const handleTagDelete = () => {
        if (!deletingTagId) {
            return;
        }

        deleteTag(deletingTagId, {
            onSuccess: () => {
                toast.success(t('Tags.DeleteModal.success'));
                handleHideDeleteModal();
            },
            onError: (err) =>
                toast.error(getErrorMessage(err, 'Tags.DeleteModal.error', t)),
        });
    };

    const handleTagUpdate = (data: TagData) => {
        if (!editingTag) {
            return;
        }

        updateTag(
            { ...data, id: editingTag.id },
            {
                onSuccess: () => {
                    toast.success(t('Tags.EditModal.success'));
                    handleHideEditModal();
                },
                onError: (err) =>
                    toast.error(getErrorMessage(err, 'Tags.EditModal.error', t)),
            }
        );
    };

    const handleTagCreate = (data: TagData) => {
        createTag(data, {
            onSuccess: () => {
                toast.success(t('Tags.CreateModal.success'));
                handleHideCreateModal();
            },
            onError: (err) =>
                toast.error(getErrorMessage(err, 'Tags.CreateModal.error', t)),
        });
    };

    return (
        <>
            <div className={styles.TagsView}>
                <PageHeader
                    title={t('Tags.tags')}
                    rightActions={
                        !isEmpty && (
                            <Button onClick={handleShowCreateModal}>
                                <span className={styles.TagsView__buttonWrapper}>
                                    <Plus width={16} height={16} />
                                    <span>{t('Tags.newTag')}</span>
                                </span>
                            </Button>
                        )
                    }
                />
                {isEmpty ? (
                    <EmptyIntro
                        symbol={'hash'}
                        title={t('Tags.Empty.title')}
                        description={t('Tags.Empty.description')}
                        buttonText={t('Tags.Empty.button')}
                        onClick={handleShowCreateModal}
                    />
                ) : (
                    <ProgressTable
                        isLoading={isPending}
                        items={tags ?? []}
                        usedIn={'tags'}
                        onItemClick={(tag) => handleTagClick(tag.id)}
                        onItemEdit={handleShowEditModal}
                        onItemDelete={(tag) => handleShowDeleteModal(tag.id)}
                        onAddClick={handleShowCreateModal}
                    />
                )}
            </div>
            {!!deletingTagId && (
                <ConfirmModal
                    isOpen={!!deletingTagId}
                    onClose={handleHideDeleteModal}
                    title={t('Tags.DeleteModal.title')}
                    description={t('Tags.DeleteModal.description')}
                    confirmText={t('General.delete')}
                    onConfirm={handleTagDelete}
                    isLoading={isDeleting}
                    confirmIcon={<Trash width={16} height={16} />}
                    variant={'danger'}
                />
            )}
            {!!editingTag && (
                <LabelColorModal
                    isOpen={!!editingTag}
                    onClose={handleHideEditModal}
                    onSubmit={handleTagUpdate}
                    schema={TagSchema}
                    title={t('Tags.EditModal.title')}
                    description={t('Tags.EditModal.description')}
                    nameLabel={t('Tags.CreateModal.name')}
                    colorLabel={t('Tags.CreateModal.color')}
                    defaultValues={{ label: editingTag.label, color: editingTag.color }}
                />
            )}
            {showCreateModal && (
                <LabelColorModal
                    isOpen={showCreateModal}
                    onClose={handleHideCreateModal}
                    onSubmit={handleTagCreate}
                    schema={TagSchema}
                    title={t('Tags.CreateModal.title')}
                    description={t('Tags.CreateModal.description')}
                    nameLabel={t('Tags.CreateModal.name')}
                    colorLabel={t('Tags.CreateModal.color')}
                    defaultValues={{ label: '', color: PRESET_COLORS[0] }}
                    creating
                />
            )}
        </>
    );
};
