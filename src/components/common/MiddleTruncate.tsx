// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

const MiddleTruncate = ({ text }: { text: string }) => {
  const middle = Math.ceil(text.length / 2);

  return (
    <span className="flex min-w-0 whitespace-nowrap">
      <span className="truncate">{text.slice(0, middle)}</span>
      <span className="overflow-hidden [direction:rtl]">
        <span dir="ltr">{text.slice(middle)}</span>
      </span>
    </span>
  );
};

export default MiddleTruncate;
