import React, { useState } from 'react';
import { Modal, Input, Button, Tag, App as AntdApp } from 'antd';
import { Database, KeyRound, CheckCircle2, Sparkles } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { getRawgApiKey, setRawgApiKey } from '../../services/rawgApi';

interface ApiConfigModalProps {
  open: boolean;
  onClose: () => void;
}

export const ApiConfigModal: React.FC<ApiConfigModalProps> = ({ open, onClose }) => {
  const { message } = AntdApp.useApp();
  const queryClient = useQueryClient();
  const [apiKey, setApiKey] = useState(getRawgApiKey());

  const handleSave = () => {
    setRawgApiKey(apiKey);
    queryClient.invalidateQueries();
    message.success(
      apiKey.trim()
        ? 'RAWG API key saved! Queries will now sync with RAWG live database.'
        : 'Switched to built-in Curated Mock Catalog.'
    );
    onClose();
  };

  const handleClear = () => {
    setApiKey('');
    setRawgApiKey('');
    queryClient.invalidateQueries();
    message.info('Cleared RAWG key. Running on built-in Curated Mock Catalog.');
    onClose();
  };

  const activeKey = Boolean(getRawgApiKey());

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      title={
        <div className="flex items-center gap-2.5 text-white">
          <Database className="h-5 w-5 text-violet-400" />
          <span className="font-display text-lg font-bold">RAWG API Data Source</span>
        </div>
      }
    >
      <div className="space-y-4 pt-2 text-sm text-slate-300">
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3">
          <div className="flex items-center gap-2">
            {activeKey ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <Sparkles className="h-4 w-4 text-violet-400" />
            )}
            <span className="font-medium text-white">Current Mode</span>
          </div>
          <Tag color={activeKey ? 'green' : 'purple'}>
            {activeKey ? 'RAWG Live API' : 'Curated Fallback Mode'}
          </Tag>
        </div>

        <p className="leading-relaxed text-slate-400">
          GameVerse supports the{' '}
          <a
            href="https://rawg.io/apidocs"
            target="_blank"
            rel="noreferrer"
            className="text-sky-400 underline hover:text-sky-300"
          >
            RAWG Video Games Database API
          </a>
          . If no API key is provided or if the API is unreachable, GameVerse automatically runs on
          its full curated catalog with zero interruption.
        </p>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <KeyRound className="h-3.5 w-3.5 text-violet-400" />
            RAWG API Key (optional)
          </label>
          <Input.Password
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste your RAWG API key or leave empty for mock catalog"
            size="large"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          {activeKey && (
            <Button onClick={handleClear} danger ghost>
              Use Curated Mock
            </Button>
          )}
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" onClick={handleSave}>
            Save & Apply
          </Button>
        </div>
      </div>
    </Modal>
  );
};
