import Modal from "./Modal";

// A modal with a list of choices. items: { key, label, sublabel, leading, right, onClick }
export default function PickerModal({ open, title, description, items, onClose, empty }) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      {description && <p className="-mt-2 text-sm text-mute">{description}</p>}

      {items.length === 0 ? (
        <p className="text-sm text-mute">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                onClick={item.onClick}
                className="flex w-full items-center gap-3 rounded-2xl border border-black/[0.06] bg-white px-3 py-3 text-left transition hover:bg-[#f3faf5]"
              >
                {item.leading}

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{item.label}</span>
                  {item.sublabel && (
                    <span className="block truncate text-xs text-mute">{item.sublabel}</span>
                  )}
                </span>

                {item.right}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
