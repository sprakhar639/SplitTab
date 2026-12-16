import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import FeatureGate from "../../../shared/components/FeatureGate";
import Button from "../../../shared/components/Button";
import Input from "../../../shared/components/Input";
import Modal from "../../../shared/components/Modal";
import { SuccessNotice } from "../../../shared/components/Notice";
import { deleteGroup, renameGroup } from "../group.service";

export default function GroupSettings() {
  const navigate = useNavigate();
  const { group, isAdmin, setGroup } = useOutletContext();

  const [name, setName] = useState(group.name);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleRename(e) {
    e.preventDefault();

    const trimmed = name.trim();

    if (!trimmed) {
      setError("Group name can't be empty");
      return;
    }

    setSaving(true);
    setSaved(false);

    try {
      await renameGroup(group.id, trimmed);
      setGroup({ name: trimmed });
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setSaving(true);

    try {
      await deleteGroup(group.id);
      navigate("/groups", { replace: true });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (!isAdmin) {
    return (
      <div className="st-card p-6">
        <h2 className="text-lg font-extrabold">Group settings</h2>
        <p className="mt-1 text-sm text-mute">
          Only group admins can rename or delete this group.
        </p>
      </div>
    );
  }

  return (
    <div className="grid max-w-2xl gap-5">
      <FeatureGate feature="groupRename">
      <form onSubmit={handleRename} className="st-card flex flex-col gap-4 p-5" noValidate>
        <h2 className="text-lg font-extrabold">Group name</h2>

        <Input
          id="rename-group"
          label="Name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
            setSaved(false);
          }}
          error={error}
        />

        {saved && <SuccessNotice>Group renamed</SuccessNotice>}

        <div>
          <Button type="submit" loading={saving} disabled={name.trim() === group.name}>
            Save changes
          </Button>
        </div>
      </form>
      </FeatureGate>

      <FeatureGate feature="groupDelete">
      <section className="st-card flex flex-col gap-3 border-rose/20 p-5">
        <h2 className="text-lg font-extrabold text-rose">Delete group</h2>
        <p className="text-sm text-mute">
          The group disappears for every member. Its expenses and settlements stay in the database.
        </p>
        <div>
          <Button variant="danger" onClick={() => setConfirmDelete(true)}>
            Delete group
          </Button>
        </div>
      </section>
      </FeatureGate>

      <Modal
        open={confirmDelete}
        title={`Delete ${group.name}?`}
        onClose={() => setConfirmDelete(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Keep group
            </Button>
            <Button variant="danger" loading={saving} onClick={handleDelete}>
              Delete group
            </Button>
          </>
        }
      >
        <p className="text-sm text-mute">This can't be undone from the app.</p>
        {error && <p className="text-xs font-semibold text-danger">{error}</p>}
      </Modal>
    </div>
  );
}
