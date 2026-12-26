import { useEffect, useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import type { MenuItem } from '../data/menus';
import {
  hasSubMenu,
  toggleAccordionIndex,
  type SelectedNavigation,
} from '../utils/menuHelpers';

interface MobMenuProps {
  menus: MenuItem[];
  onSelect: (selection: SelectedNavigation) => void;
}

const subMenuDrawer: Variants = {
  enter: {
    height: 'auto',
    opacity: 1,
    overflow: 'hidden',
    transition: {
      duration: 0.25,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
  exit: {
    height: 0,
    opacity: 0,
    overflow: 'hidden',
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 0.2, 1] as const,
    },
  },
};

export default function MobMenu({ menus, onSelect }: MobMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [clickedIndex, setClickedIndex] = useState<number | null>(null);

  const toggleDrawer = () => {
    setIsOpen((prev) => !prev);
    setClickedIndex(null);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setClickedIndex(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div>
      <button
        type="button"
        className="lg:hidden z-[999] relative flex-center justify-center p-2 rounded-lg text-neutral-700 hover:bg-neutral-900/[0.05] hover:text-neutral-950 dark:text-gray-200 dark:hover:bg-white/5 dark:hover:text-white transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
        onClick={toggleDrawer}
        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation-drawer"
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      <motion.div
        id="mobile-navigation-drawer"
        aria-hidden={!isOpen}
        className={`fixed left-0 right-0 top-16 z-[998] overflow-y-auto h-[calc(100dvh-4rem)] bg-white dark:bg-[#18181A] backdrop-blur text-neutral-900 dark:text-white p-6 pb-20 border-t border-neutral-200 dark:border-white/[0.06] transition-colors duration-300 ${
          isOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        initial={{ x: '-100%' }}
        animate={{ x: isOpen ? '0%' : '-100%' }}
        transition={{ type: 'tween', duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        <ul className="space-y-1">
          {menus.map((menu, index) => {
            const isClicked = clickedIndex === index;
            const menuHasSub = hasSubMenu(menu);

            return (
              <li key={menu.name}>
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  aria-expanded={menuHasSub ? isClicked : undefined}
                  onClick={() => {
                    if (menuHasSub) {
                      setClickedIndex((prev) =>
                        toggleAccordionIndex(prev, index),
                      );
                    } else {
                      onSelect({ section: menu.name });
                      setIsOpen(false);
                      setClickedIndex(null);
                    }
                  }}
                  className="flex-center-between w-full p-4 hover:bg-neutral-900/[0.04] dark:hover:bg-white/5 rounded-md cursor-pointer relative text-left transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
                >
                  <span className="font-medium">{menu.name}</span>
                  {menuHasSub && (
                    <ChevronDown
                      size={18}
                      className={`ml-auto transition-transform duration-200 ${
                        isClicked ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </button>

                {menuHasSub && menu.subMenu && (
                  <motion.ul
                    initial="exit"
                    animate={isClicked ? 'enter' : 'exit'}
                    variants={subMenuDrawer}
                    className="ml-5"
                  >
                    {menu.subMenu.map(({ name, desc, icon: Icon }) => (
                      <li key={name}>
                        <button
                          type="button"
                          tabIndex={isOpen && isClicked ? 0 : -1}
                          onClick={() => {
                            onSelect({ section: menu.name, item: name, desc });
                            setIsOpen(false);
                            setClickedIndex(null);
                          }}
                          className="w-full p-2.5 flex-center hover:bg-neutral-900/[0.04] dark:hover:bg-white/5 rounded-md gap-x-3 cursor-pointer text-left text-neutral-600 hover:text-neutral-950 dark:text-gray-200 dark:hover:text-white transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
                        >
                          <Icon size={17} className="shrink-0 text-neutral-400 dark:text-gray-400" />
                          <span>{name}</span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </li>
            );
          })}
        </ul>
      </motion.div>
    </div>
  );
}
