import { useEffect, useRef, useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { MenuItem } from '../data/menus';
import {
  getGridColsClass,
  getSubMenuAlignmentClass,
  getSubMenuHeading,
  hasSubMenu,
  type SelectedNavigation,
} from '../utils/menuHelpers';

interface DesktopMenuProps {
  menu: MenuItem;
  isActive: boolean;
  onSelect: (selection: SelectedNavigation) => void;
}

const subMenuAnimate: Variants = {
  enter: {
    opacity: 1,
    rotateX: 0,
    transition: {
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1] as const,
    },
    display: 'block',
  },
  exit: {
    opacity: 0,
    rotateX: -15,
    transition: {
      duration: 0.25,
      ease: [0.4, 0, 0.2, 1] as const,
    },
    transitionEnd: {
      display: 'none',
    },
  },
};

export default function DesktopMenu({
  menu,
  isActive,
  onSelect,
}: DesktopMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const itemRef = useRef<HTMLLIElement>(null);
  const menuHasSub = hasSubMenu(menu);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (itemRef.current && !itemRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleTriggerClick = () => {
    if (menuHasSub) {
      setIsOpen((prev) => !prev);
    } else {
      onSelect({ section: menu.name });
    }
  };

  return (
    <motion.li
      ref={itemRef}
      className="group/link relative"
      onHoverStart={() => {
        if (menuHasSub) setIsOpen(true);
      }}
      onHoverEnd={() => {
        if (menuHasSub) setIsOpen(false);
      }}
    >
      <button
        type="button"
        onClick={handleTriggerClick}
        aria-haspopup={menuHasSub ? 'menu' : undefined}
        aria-expanded={menuHasSub ? isOpen : undefined}
        className={`relative flex-center gap-1 cursor-pointer px-3 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 rounded-md ${
          isActive || isOpen
            ? 'text-neutral-950 dark:text-white'
            : 'text-neutral-600 hover:text-neutral-950 dark:text-gray-300 dark:hover:text-white'
        }`}
      >
        <span>{menu.name}</span>
        {menuHasSub && (
          <ChevronDown
            size={15}
            className={`transition-transform duration-200 opacity-70 ${
              isOpen ? 'rotate-180 opacity-100' : 'group-hover/link:rotate-180 group-hover/link:opacity-100'
            }`}
          />
        )}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-rose-600 dark:bg-rose-500 transition-transform duration-200 origin-center ${
            isActive ? 'scale-x-100' : 'scale-x-0 group-hover/link:scale-x-75'
          }`}
        />
      </button>

      {menuHasSub && menu.subMenu && (
        <div
          className={`sub-menu-wrapper min-w-max max-w-[calc(100vw-2rem)] ${getSubMenuAlignmentClass(menu.gridCols)} ${
            isOpen ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <motion.div
            role="menu"
            aria-label={`${menu.name} submenu`}
            className="sub-menu"
            initial="exit"
            animate={isOpen ? 'enter' : 'exit'}
            variants={subMenuAnimate}
            style={{ perspective: 1000 }}
          >
            <div className={`grid gap-7 ${getGridColsClass(menu.gridCols)}`}>
            {menu.subMenu.map((submenu, index) => {
              const Icon = submenu.icon;
              const heading = getSubMenuHeading(menu, index);

              return (
                <div key={submenu.name} className="relative">
                  {heading && (
                    <p className="text-sm mb-4 text-neutral-500 dark:text-gray-500 whitespace-nowrap">
                      {heading}
                    </p>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelect({
                        section: menu.name,
                        item: submenu.name,
                        desc: submenu.desc,
                      });
                      setIsOpen(false);
                    }}
                    className="flex-center gap-x-4 group/menubox w-full text-left cursor-pointer rounded-lg p-1.5 -m-1.5 hover:bg-neutral-900/[0.04] dark:hover:bg-white/5 transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
                  >
                    <div className="bg-neutral-900/[0.05] text-neutral-700 group-hover/menubox:bg-neutral-900 group-hover/menubox:text-white dark:bg-white/5 dark:text-gray-200 dark:group-hover/menubox:bg-white dark:group-hover/menubox:text-gray-900 w-fit p-2 rounded-md transition duration-300 shrink-0">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h6 className="font-semibold text-neutral-900 dark:text-white whitespace-nowrap">
                        {submenu.name}
                      </h6>
                      <p className="text-sm text-neutral-500 dark:text-gray-400 whitespace-nowrap">
                        {submenu.desc}
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
            </div>
          </motion.div>
        </div>
      )}
    </motion.li>
  );
}
