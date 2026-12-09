import LogoBlue from '@/assets/images/logo-dark-square.svg?react';
import LogoBlueDarkTheme from '@/assets/images/logo-white-square.svg?react';
import LogoSquare from '@/assets/images/logo-square.svg?react';
import { useTheme } from '@/hooks/useTheme';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Button } from '@/components/ui/Button/Button';
import { useTranslation } from 'react-i18next';
import { SidebarProfileButton } from './SidebarProfileButton/SidebarProfileButton';
import { Link } from '@tanstack/react-router';
import { useProjectStore } from '@/store/projectStore';
import sidebarButtonsData from '@/data/sidebarButtonsData';
import { ChevronRight, Folder, Tag as TagIcon, PanelLeft, Plus, X } from 'lucide-react';
import { useTagStore } from '@/store/tagStore';
import { useNavigate } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { useSidebarSections } from '@/hooks/useSidebarSections';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import { Popover, type PopoverHandle } from '@/components/ui/Popover/Popover';
import { SidebarProfileMenu } from './SidebarProfileMenu/SidebarProfileMenu';
import { useAuthStore } from '@/store/authStore';
import styles from './Sidebar.module.scss';

type SidebarProps = {
    onTimerClick?: () => void;
};

export const Sidebar = (props: SidebarProps) => {
    const { t } = useTranslation();
    const theme = useTheme((s) => s.theme);
    const projects = useProjectStore((s) => s.projects);
    const tags = useTagStore((s) => s.tags);
    const navigateGlobal = useNavigate();
    const { user } = useAuthStore();
    const isCollapsible = useMediaQuery('(max-width: 1280px)');
    const [isExpanded, setIsExpanded] = useState(false);
    const areProjectsOpen = useSidebarSections((s) => s.areProjectsOpen);
    const areTagsOpen = useSidebarSections((s) => s.areTagsOpen);
    const toggleProjects = useSidebarSections((s) => s.toggleProjects);
    const toggleTags = useSidebarSections((s) => s.toggleTags);
    const profilePopoverRef = useRef<PopoverHandle>(null);

    const closeSidebar = () => setIsExpanded(false);
    const toggleSidebar = () => setIsExpanded((prev) => !prev);

    const handleFilterTag = (tagId: string) => {
        closeSidebar();
        navigateGlobal({
            to: '/dashboard/tasks',
            search: { tag: tagId },
        });
    };

    const handleFilterProject = (projectId: string) => {
        closeSidebar();
        navigateGlobal({
            to: '/dashboard/tasks',
            search: { project: projectId },
        });
    };

    const isCollapsed = isCollapsible && !isExpanded;

    return (
        <>
            {isCollapsible && <div className={styles.Sidebar__spacer} />}

            <AnimatePresence>
                {isCollapsible && isExpanded && (
                    <motion.div
                        key={'backdrop'}
                        className={styles.Sidebar__backdrop}
                        onClick={closeSidebar}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    />
                )}
            </AnimatePresence>

            <motion.aside
                className={clsx(
                    styles.Sidebar,
                    isCollapsible && styles['Sidebar--overlay'],
                    isCollapsible && isExpanded && styles['Sidebar--expanded'],
                    isCollapsed && styles['Sidebar--collapsed']
                )}
                initial={false}
                animate={{ width: isCollapsed ? 64 : 248 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
            >
                <div
                    className={clsx(
                        styles.Sidebar__header,
                        isCollapsed && styles['Sidebar__header--collapsed']
                    )}
                >
                    <div className={styles.Sidebar__logoLink}>
                        {isCollapsed ? (
                            <LogoSquare width={36} height={36} />
                        ) : theme === 'light' ? (
                            <LogoBlue height={40} width={110} />
                        ) : (
                            <LogoBlueDarkTheme height={40} width={110} />
                        )}
                    </div>
                    {isCollapsible && (
                        <button
                            type={'button'}
                            className={styles.Sidebar__toggle}
                            onClick={toggleSidebar}
                            aria-label={t(
                                isExpanded ? 'Sidebar.collapse' : 'Sidebar.expand'
                            )}
                        >
                            {isExpanded ? (
                                <X width={18} height={18} />
                            ) : (
                                <PanelLeft width={18} height={18} />
                            )}
                        </button>
                    )}
                </div>

                <Button
                    className={clsx(
                        styles.Sidebar__buttonTimer,
                        isCollapsed && styles['Sidebar__buttonTimer--collapsed']
                    )}
                    onClick={props.onTimerClick}
                    havePlayIcon
                    fullWidth
                >
                    {!isCollapsed && <p>{t('Sidebar.startFocus')}</p>}
                </Button>

                <nav className={styles.Sidebar__buttonsWrapper}>
                    {sidebarButtonsData.map((item) => {
                        return (
                            <Link
                                to={item.view}
                                key={item.view}
                                className={clsx(
                                    styles.Sidebar__button,
                                    isCollapsed && styles['Sidebar__button--collapsed']
                                )}
                                activeProps={{
                                    className: styles['Sidebar__button--active'],
                                }}
                                onClick={closeSidebar}
                            >
                                <span className={styles.Sidebar__buttonIcon}>
                                    {item.icon}
                                </span>
                                {!isCollapsed && t(item.text)}
                            </Link>
                        );
                    })}
                </nav>
                <div className={styles.Sidebar__scrollableWrapper}>
                    <div>
                        {isCollapsed ? (
                            <button
                                type={'button'}
                                className={styles.Sidebar__collapsedSectionButton}
                                onClick={toggleSidebar}
                                aria-label={t('Sidebar.projects')}
                            >
                                <Folder width={18} height={18} />
                            </button>
                        ) : (
                            <>
                                {projects.length === 0 ? (
                                    <>
                                        <Link
                                            to={'/dashboard/projects'}
                                            className={styles.Sidebar__subTitleStatic}
                                            activeProps={{
                                                className:
                                                    styles['Sidebar__subTitle--active'],
                                            }}
                                            onClick={closeSidebar}
                                        >
                                            <span className={styles.Sidebar__subTitle}>
                                                {t('Sidebar.projects')}
                                            </span>
                                        </Link>
                                        <Link
                                            to={'/dashboard/projects'}
                                            className={styles.Sidebar__emptyListLink}
                                            onClick={closeSidebar}
                                        >
                                            <span>{t('Sidebar.addProject')}</span>
                                            <Plus width={16} height={16} />
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <div className={styles.Sidebar__subTitleWrapper}>
                                            <Link
                                                to={'/dashboard/projects'}
                                                className={styles.Sidebar__subTitleLink}
                                                activeProps={{
                                                    className:
                                                        styles[
                                                            'Sidebar__subTitle--active'
                                                        ],
                                                }}
                                                onClick={closeSidebar}
                                            >
                                                <span
                                                    className={styles.Sidebar__subTitle}
                                                >
                                                    {t('Sidebar.projects')}
                                                </span>
                                            </Link>
                                            <button
                                                type={'button'}
                                                className={styles.Sidebar__subTitleToggle}
                                                onClick={toggleProjects}
                                                aria-expanded={areProjectsOpen}
                                                aria-label={t(
                                                    areProjectsOpen
                                                        ? 'Sidebar.collapseSection'
                                                        : 'Sidebar.expandSection'
                                                )}
                                            >
                                                <ChevronRight
                                                    width={16}
                                                    height={16}
                                                    className={clsx(
                                                        styles.Sidebar__subTitleChevron,
                                                        areProjectsOpen &&
                                                            styles[
                                                                'Sidebar__subTitleChevron--open'
                                                            ]
                                                    )}
                                                />
                                            </button>
                                        </div>
                                        <AnimatePresence initial={false}>
                                            {areProjectsOpen && (
                                                <motion.div
                                                    key={'projects-list'}
                                                    className={
                                                        styles.Sidebar__collapsible
                                                    }
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{
                                                        height: 'auto',
                                                        opacity: 1,
                                                    }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                >
                                                    <ul
                                                        className={
                                                            styles.Sidebar__itemList
                                                        }
                                                    >
                                                        {projects.map((project) => {
                                                            return (
                                                                <li key={project.id}>
                                                                    <button
                                                                        className={
                                                                            styles.Sidebar__itemButton
                                                                        }
                                                                        type={'button'}
                                                                        onClick={() =>
                                                                            handleFilterProject(
                                                                                project.id
                                                                            )
                                                                        }
                                                                    >
                                                                        <span
                                                                            className={
                                                                                styles.Sidebar__itemColorWrapper
                                                                            }
                                                                        >
                                                                            <span
                                                                                className={
                                                                                    styles.Sidebar__itemDot
                                                                                }
                                                                                style={{
                                                                                    backgroundColor:
                                                                                        project.color,
                                                                                }}
                                                                            />
                                                                            <span
                                                                                className={
                                                                                    styles.Sidebar__itemText
                                                                                }
                                                                            >
                                                                                {
                                                                                    project.label
                                                                                }
                                                                            </span>
                                                                        </span>
                                                                        <span
                                                                            className={
                                                                                styles.Sidebar__itemCount
                                                                            }
                                                                        >
                                                                            {
                                                                                project
                                                                                    ._count
                                                                                    .tasks
                                                                            }
                                                                        </span>
                                                                    </button>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                    <div>
                        {isCollapsed ? (
                            <button
                                type={'button'}
                                className={styles.Sidebar__collapsedSectionButton}
                                onClick={toggleSidebar}
                                aria-label={t('Sidebar.tags')}
                            >
                                <TagIcon width={18} height={18} />
                            </button>
                        ) : (
                            <>
                                {tags.length === 0 ? (
                                    <>
                                        <Link
                                            to={'/dashboard/tags'}
                                            className={styles.Sidebar__subTitleStatic}
                                            activeProps={{
                                                className:
                                                    styles['Sidebar__subTitle--active'],
                                            }}
                                            onClick={closeSidebar}
                                        >
                                            <span className={styles.Sidebar__subTitle}>
                                                {t('Sidebar.tags')}
                                            </span>
                                        </Link>
                                        <Link
                                            to={'/dashboard/tags'}
                                            className={styles.Sidebar__emptyListLink}
                                            onClick={closeSidebar}
                                        >
                                            <span>{t('Sidebar.addTag')}</span>
                                            <Plus width={16} height={16} />
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <div className={styles.Sidebar__subTitleWrapper}>
                                            <Link
                                                to={'/dashboard/tags'}
                                                className={styles.Sidebar__subTitleLink}
                                                activeProps={{
                                                    className:
                                                        styles[
                                                            'Sidebar__subTitle--active'
                                                        ],
                                                }}
                                                onClick={closeSidebar}
                                            >
                                                <span
                                                    className={styles.Sidebar__subTitle}
                                                >
                                                    {t('Sidebar.tags')}
                                                </span>
                                            </Link>
                                            <button
                                                type={'button'}
                                                className={styles.Sidebar__subTitleToggle}
                                                onClick={toggleTags}
                                                aria-expanded={areTagsOpen}
                                                aria-label={t(
                                                    areTagsOpen
                                                        ? 'Sidebar.collapseSection'
                                                        : 'Sidebar.expandSection'
                                                )}
                                            >
                                                <ChevronRight
                                                    width={16}
                                                    height={16}
                                                    className={clsx(
                                                        styles.Sidebar__subTitleChevron,
                                                        areTagsOpen &&
                                                            styles[
                                                                'Sidebar__subTitleChevron--open'
                                                            ]
                                                    )}
                                                />
                                            </button>
                                        </div>
                                        <AnimatePresence initial={false}>
                                            {areTagsOpen && (
                                                <motion.div
                                                    key={'tags-list'}
                                                    className={
                                                        styles.Sidebar__collapsible
                                                    }
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{
                                                        height: 'auto',
                                                        opacity: 1,
                                                    }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                >
                                                    <ul
                                                        className={
                                                            styles.Sidebar__itemList
                                                        }
                                                    >
                                                        {tags.map((tag) => {
                                                            return (
                                                                <li key={tag.id}>
                                                                    <button
                                                                        className={
                                                                            styles.Sidebar__itemButton
                                                                        }
                                                                        type={'button'}
                                                                        onClick={() =>
                                                                            handleFilterTag(
                                                                                tag.id
                                                                            )
                                                                        }
                                                                    >
                                                                        <span
                                                                            className={
                                                                                styles.Sidebar__itemColorWrapper
                                                                            }
                                                                        >
                                                                            <span
                                                                                className={
                                                                                    styles.Sidebar__itemHash
                                                                                }
                                                                                style={{
                                                                                    color: tag.color,
                                                                                }}
                                                                            >
                                                                                #
                                                                            </span>
                                                                            <span
                                                                                className={
                                                                                    styles.Sidebar__itemText
                                                                                }
                                                                            >
                                                                                {
                                                                                    tag.label
                                                                                }
                                                                            </span>
                                                                        </span>
                                                                        <span
                                                                            className={
                                                                                styles.Sidebar__itemCount
                                                                            }
                                                                        >
                                                                            {
                                                                                tag._count
                                                                                    .tasks
                                                                            }
                                                                        </span>
                                                                    </button>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                </div>

                <div
                    className={clsx(
                        styles.Sidebar__profileWrapper,
                        isCollapsed && styles['Sidebar__profileWrapper--collapsed']
                    )}
                >
                    <Popover
                        ref={profilePopoverRef}
                        side={'top'}
                        className={styles.Sidebar__popover}
                        triggerClassName={styles.Sidebar__popoverFullWidth}
                        contentClassName={
                            isCollapsed
                                ? styles.Sidebar__popoverContentCollapsed
                                : styles.Sidebar__popoverFullWidth
                        }
                        panelClassName={styles.Sidebar__popoverPanel}
                        trigger={<SidebarProfileButton isCollapsed={isCollapsed} />}
                    >
                        <SidebarProfileMenu
                            onClick={() => profilePopoverRef.current?.close()}
                            email={user?.email ?? ''}
                            firstName={user?.firstName ?? ''}
                            lastName={user?.lastName ?? undefined}
                        />
                    </Popover>
                </div>
            </motion.aside>
        </>
    );
};
