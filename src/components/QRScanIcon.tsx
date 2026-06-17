// Copyright 2026 Zozimus Technologies
import React from 'react';
import {View} from 'react-native';

interface Props {
  size?: number;
  color?: string;
}

/**
 * A stylised QR-code-being-scanned icon drawn entirely with React Native Views.
 * Renders corner-bracket frame + QR dot pattern, all in a single colour.
 */
export default function QRScanIcon({size = 24, color = '#3d7ea6'}: Props) {
  const bw = Math.max(2, Math.round(size * 0.1));   // bracket line width
  const cw = Math.round(size * 0.3);                 // corner arm length
  const dotSz = Math.round(size * 0.11);             // individual QR dot
  const gap = Math.round(size * 0.05);               // gap between dots

  const gridDim = 3 * dotSz + 2 * gap;
  const gridLeft = (size - gridDim) / 2;
  const gridTop = (size - gridDim) / 2;

  // QR-ish dot pattern (3x3)
  const pattern = [
    [1, 0, 1],
    [0, 1, 0],
    [1, 1, 1],
  ];

  const cornerStyle = (
    t: boolean,
    r: boolean,
    b: boolean,
    l: boolean,
    pos: object,
  ) => ({
    position: 'absolute' as const,
    width: cw,
    height: cw,
    borderColor: color,
    borderTopWidth: t ? bw : 0,
    borderRightWidth: r ? bw : 0,
    borderBottomWidth: b ? bw : 0,
    borderLeftWidth: l ? bw : 0,
    ...pos,
  });

  return (
    <View style={{width: size, height: size}}>
      {/* Corner brackets */}
      <View style={cornerStyle(true,  false, false, true,  {top: 0,    left: 0})} />
      <View style={cornerStyle(true,  true,  false, false, {top: 0,    right: 0})} />
      <View style={cornerStyle(false, false, true,  true,  {bottom: 0, left: 0})} />
      <View style={cornerStyle(false, true,  true,  false, {bottom: 0, right: 0})} />

      {/* QR dot grid */}
      {pattern.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <View
              key={`${r}-${c}`}
              style={{
                position: 'absolute',
                width: dotSz,
                height: dotSz,
                backgroundColor: color,
                borderRadius: 1,
                top: gridTop + r * (dotSz + gap),
                left: gridLeft + c * (dotSz + gap),
              }}
            />
          ) : null,
        ),
      )}
    </View>
  );
}
