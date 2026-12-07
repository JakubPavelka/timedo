import {
    useCreateProject,
    useDeleteProject,
    useGetProjectsWithTasks,
    useUpdateProject,
} from '@/hooks/api/useProject';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Plus, Trash } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { ConfirmModal } from '@/components/ui/Modal/ConfirmModal/ConfirmModal';
import { toast } from 'sonner';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { LabelColorModal } from '@/components/ui/Modal/LabelColorModal/LabelColorModal';
import {
    ProjectSchema,
    type ProjectData,
} from '@timedo/shared/src/schemas/projectSchema';
import type { ProjectWithTasks } from '@/api/project/project.api';
import { PRESET_COLORS } from '@/data/labelColorData';
import { PageHeader } from '@/components/ui/PageHeader/PageHeader';
import { EmptyIntro } from '@/components/ui/EmptyIntro/EmptyIntro';
import { ProgressTable } from '@/components/ui/ProgressTable/ProgressTable';
import styles from './ProjectsView.module.scss';

export const ProjectsView = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);
    const [editingProject, setEditingProject] = useState<ProjectWithTasks | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const { data: projects, isPending } = useGetProjectsWithTasks();
    const { mutate: deleteProject, isPending: isDeleting } = useDeleteProject();
    const { mutate: updateProject } = useUpdateProject();
    const { mutate: createProject } = useCreateProject();
    const isEmpty = projects?.length === 0;

    const handleShowEditModal = (project: ProjectWithTasks) => setEditingProject(project);
    const handleHideEditModal = () => setEditingProject(null);
    const handleShowDeleteModal = (projectId: string) => setDeletingProjectId(projectId);
    const handleHideDeleteModal = () => setDeletingProjectId(null);
    const handleShowCreateModal = () => setShowCreateModal(true);
    const handleHideCreateModal = () => setShowCreateModal(false);
    const handleProjectClick = (projectId: string) =>
        navigate({ to: '/dashboard/tasks', search: { project: projectId } });

    const handleProjectDelete = () => {
        if (!deletingProjectId) {
            return;
        }

        deleteProject(deletingProjectId, {
            onSuccess: () => {
                toast.success(t('Projects.DeleteModal.success'));
                handleHideDeleteModal();
            },
            onError: (err) =>
                toast.error(getErrorMessage(err, 'Projects.DeleteModal.error', t)),
        });
    };

    const handleProjectUpdate = (data: ProjectData) => {
        if (!editingProject) {
            return;
        }

        updateProject(
            { ...data, id: editingProject.id },
            {
                onSuccess: () => {
                    toast.success(t('Projects.EditModal.success'));
                    handleHideEditModal();
                },
                onError: (err) =>
                    toast.error(getErrorMessage(err, 'Projects.EditModal.error', t)),
            }
        );
    };

    const handleProjectCreate = (data: ProjectData) => {
        createProject(data, {
            onSuccess: () => {
                toast.success(t('Projects.CreateModal.success'));
                handleHideCreateModal();
            },
            onError: (err) =>
                toast.error(getErrorMessage(err, 'Projects.CreateModal.error', t)),
        });
    };

    return (
        <>
            <div className={styles.ProjectsView}>
                <PageHeader
                    title={t('Projects.projects')}
                    rightActions={
                        !isEmpty && (
                            <Button onClick={handleShowCreateModal}>
                                <span className={styles.ProjectsView__buttonWrapper}>
                                    <Plus width={16} height={16} />
                                    <span>{t('Projects.newProject')}</span>
                                </span>
                            </Button>
                        )
                    }
                />
                {isEmpty ? (
                    <EmptyIntro
                        title={t('Projects.Empty.title')}
                        description={t('Projects.Empty.description')}
                        buttonText={t('Projects.Empty.button')}
                        onClick={handleShowCreateModal}
                    />
                ) : (
                    <ProgressTable
                        isLoading={isPending}
                        items={projects ?? []}
                        usedIn={'projects'}
                        onItemClick={(p) => handleProjectClick(p.id)}
                        onItemEdit={handleShowEditModal}
                        onItemDelete={(p) => handleShowDeleteModal(p.id)}
                        onAddClick={handleShowCreateModal}
                    />
                )}
            </div>
            {!!deletingProjectId && (
                <ConfirmModal
                    isOpen={!!deletingProjectId}
                    onClose={handleHideDeleteModal}
                    title={t('Projects.DeleteModal.title')}
                    description={t('Projects.DeleteModal.description')}
                    confirmText={t('General.delete')}
                    onConfirm={handleProjectDelete}
                    isLoading={isDeleting}
                    confirmIcon={<Trash width={16} height={16} />}
                    variant={'danger'}
                />
            )}
            {!!editingProject && (
                <LabelColorModal
                    isOpen={!!editingProject}
                    onClose={handleHideEditModal}
                    onSubmit={handleProjectUpdate}
                    schema={ProjectSchema}
                    title={t('Projects.EditModal.title')}
                    description={t('Projects.EditModal.description')}
                    nameLabel={t('Projects.CreateModal.name')}
                    colorLabel={t('Projects.CreateModal.color')}
                    defaultValues={{
                        label: editingProject.label,
                        color: editingProject.color,
                    }}
                />
            )}
            {showCreateModal && (
                <LabelColorModal
                    isOpen={showCreateModal}
                    onClose={handleHideCreateModal}
                    onSubmit={handleProjectCreate}
                    schema={ProjectSchema}
                    title={t('Projects.CreateModal.title')}
                    description={t('Projects.CreateModal.description')}
                    nameLabel={t('Projects.CreateModal.name')}
                    colorLabel={t('Projects.CreateModal.color')}
                    defaultValues={{ label: '', color: PRESET_COLORS[0] }}
                    creating
                />
            )}
        </>
    );
};
