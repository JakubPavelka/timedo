import {
    useCallback,
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
    type ReactNode,
    type Ref,
} from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import {
    autoUpdate,
    flip,
    offset,
    shift,
    useFloating,
    type Placement,
} from '@floating-ui/react-dom';
import styles from './Popover.module.scss';

type PopoverProps = {
    trigger: ReactNode;
    children: ReactNode;
    align?: Align;
    side?: Side;
    className?: string;
    triggerClassName?: string;
    contentClassName?: string;
    panelClassName?: string;
    ref?: Ref<PopoverHandle>;
    onOpenChange?: (isOpen: boolean) => void;
};

export type PopoverHandle = {
    close: () => void;
};

type Align = 'left' | 'right' | 'middle';
type Side = 'top' | 'bottom';

const VIEWPORT_PADDING = 8;

const toPlacement = (side: Side, align: Align): Placement => {
    if (align === 'middle') {
        return side;
    }
    return `${side}-${align === 'left' ? 'start' : 'end'}`;
};

const fromPlacement = (placement: Placement): { side: Side; align: Align } => {
    const [side, alignment] = placement.split('-');
    return {
        side: side === 'top' ? 'top' : 'bottom',
        align: alignment === 'start' ? 'left' : alignment === 'end' ? 'right' : 'middle',
    };
};

const getPanelAnimation = (side: Side) => {
    const y = side === 'top' ? 4 : -4;

    return {
        initial: { opacity: 0, scale: 0.95, y },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.95, y },
        transition: { duration: 0.15 },
    };
};

export const Popover = ({
    trigger,
    children,
    align = 'left',
    side = 'bottom',
    className,
    triggerClassName,
    contentClassName,
    panelClassName,
    ref,
    onOpenChange,
}: PopoverProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLDivElement>(null);
    const [referenceEl, setReferenceEl] = useState<HTMLDivElement | null>(null);
    const [floatingEl, setFloatingEl] = useState<HTMLDivElement | null>(null);
    const { floatingStyles, placement } = useFloating({
        open: isOpen,
        elements: { reference: referenceEl, floating: floatingEl },
        placement: toPlacement(side, align),
        middleware: [
            offset(6),
            flip({ padding: VIEWPORT_PADDING }),
            shift({ padding: VIEWPORT_PADDING }),
        ],
        whileElementsMounted: autoUpdate,
    });
    const finalPosition = fromPlacement(placement);

    const setTriggerRef = useCallback((node: HTMLDivElement | null) => {
        triggerRef.current = node;
        setReferenceEl(node);
    }, []);

    const updateOpen = useCallback(
        (open: boolean) => {
            setIsOpen(open);
            onOpenChange?.(open);
        },
        [onOpenChange]
    );

    useImperativeHandle(ref, () => ({
        close: () => updateOpen(false),
    }));

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const onClickOutside = (e: MouseEvent) => {
            if (!wrapperRef.current?.contains(e.target as Node)) {
                updateOpen(false);
            }
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                updateOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener('mousedown', onClickOutside);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', onClickOutside);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen, updateOpen]);

    const handleToggle = () => updateOpen(!isOpen);

    const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggle();
        }
    };

    return (
        <div className={clsx(styles.Popover, className)} ref={wrapperRef}>
            <div
                ref={setTriggerRef}
                className={clsx(styles.Popover__trigger, triggerClassName)}
                role={'button'}
                tabIndex={0}
                aria-haspopup={'menu'}
                aria-expanded={isOpen}
                onClick={handleToggle}
                onKeyDown={handleTriggerKeyDown}
            >
                {trigger}
            </div>
            <AnimatePresence>
                {isOpen && (
                    <div
                        ref={setFloatingEl}
                        style={floatingStyles}
                        className={clsx(styles.Popover__content, contentClassName)}
                    >
                        <motion.div
                            className={clsx(
                                styles.Popover__panel,
                                styles[`Popover__panel--${finalPosition.align}`],
                                styles[`Popover__panel--${finalPosition.side}`],
                                panelClassName
                            )}
                            {...getPanelAnimation(finalPosition.side)}
                        >
                            {children}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
