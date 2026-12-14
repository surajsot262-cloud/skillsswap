import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Coins,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../store/useStore.js';
import { formatDateTime } from '../utils/format.js';
import { Avatar } from './Avatar.jsx';
import { Modal } from './Modal.jsx';

const CONFETTI_PIECES = [
  { x: -75, y: -45, color: '#6366f1', rot: -25 },
  { x: 78, y: -50, color: '#14b8a6', rot: 30 },
  { x: -95, y: 12, color: '#f59e0b', rot: -45 },
  { x: 96, y: 15, color: '#ec4899', rot: 45 },
  { x: -45, y: -72, color: '#8b5cf6', rot: -15 },
  { x: 48, y: -74, color: '#10b981', rot: 20 },
  { x: -60, y: 55, color: '#06b6d4', rot: -35 },
  { x: 64, y: 52, color: '#f43f5e', rot: 35 },
];

export function BookModal({ offer, isOpen, onClose, onGoToSessions }) {
  const { members, selectedMember, now, bookSlot } = useStore();
  const reduceMotion = useReducedMotion();

  const [step, setStep] = useState('slots'); // 'slots' | 'confirm' | 'success'
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [inlineError, setInlineError] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (isOpen && offer) {
      setStep('slots');
      setInlineError(null);
      setConfirmedBooking(null);
      const firstAvailable = offer.slots.find(
        (s) => !s.bookedBy && new Date(s.startISO).getTime() > Date.now()
      );
      setSelectedSlotId(firstAvailable ? firstAvailable.id : null);
    }
  }, [isOpen, offer]);

  if (!offer) return null;

  const mentor = members.find((m) => m.id === offer.mentorId);
  const selectedSlot = offer.slots.find((s) => s.id === selectedSlotId);

  const handleConfirm = () => {
    if (!selectedSlot) {
      setInlineError('Please select an available time slot.');
      return;
    }
    const res = bookSlot({ offerId: offer.id, slotId: selectedSlot.id });
    if (res.ok) {
      setInlineError(null);
      setConfirmedBooking(res.booking);
      setStep('success');
    } else {
      setInlineError(res.message);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        step === 'success'
          ? 'Session Booked!'
          : step === 'confirm'
          ? 'Confirm Your Booking'
          : 'Choose a Time Slot'
      }
      subtitle={
        step === 'success'
          ? 'Your credits and calendar have been updated.'
          : `${offer.title} • ${offer.duration} min • ${offer.cost} ${offer.cost === 1 ? 'credit' : 'credits'}`
      }
    >
      {step === 'slots' && (
        <div className="space-y-4">
          {/* Mentor summary */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
            <div className="flex items-center gap-3">
              <Avatar
                name={mentor?.name || 'Mentor'}
                color={mentor?.avatarColor}
                size="md"
              />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {mentor?.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {offer.category} • {offer.level}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 font-bold text-sm">
              <Coins className="w-4 h-4" aria-hidden="true" />
              <span>{offer.cost} cr</span>
            </div>
          </div>

          {/* Slot list */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Available &amp; Scheduled Slots
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {offer.slots.map((slot) => {
                const startMs = new Date(slot.startISO).getTime();
                const isTaken = slot.bookedBy !== null || slot.bookingId !== null;
                const isPast = startMs <= now;
                const disabled = isTaken || isPast;
                const reason = isTaken
                  ? 'Already taken'
                  : isPast
                  ? 'In the past'
                  : null;
                const isSelected = selectedSlotId === slot.id && !disabled;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSelectedSlotId(slot.id);
                      setInlineError(null);
                    }}
                    className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                      disabled
                        ? 'opacity-55 cursor-not-allowed bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                        : isSelected
                        ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Calendar
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">
                          {formatDateTime(slot.startISO)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          <span>{offer.duration} minutes</span>
                        </div>
                      </div>
                    </div>

                    {disabled ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        {reason}
                      </span>
                    ) : isSelected ? (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        Open
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {inlineError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{inlineError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedSlot}
              onClick={() => {
                setInlineError(null);
                setStep('confirm');
              }}
              className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed shadow-sm transition-all"
            >
              Continue to Confirm
            </button>
          </div>
        </div>
      )}

      {step === 'confirm' && selectedSlot && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Session</span>
              <span className="font-bold text-slate-900 dark:text-white text-right">
                {offer.title}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Mentor</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {mentor?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">When</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {formatDateTime(selectedSlot.startISO)} ({offer.duration}m)
              </span>
            </div>
            <div className="border-t border-slate-200 dark:border-slate-700 pt-2.5 flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Current Balance</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {selectedMember.balance} credits
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Session Cost</span>
              <span className="font-bold text-rose-600 dark:text-rose-400">
                -{offer.cost} {offer.cost === 1 ? 'credit' : 'credits'}
              </span>
            </div>
            <div className="flex justify-between items-center border-t border-slate-200 dark:border-slate-700 pt-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Balance After Booking
              </span>
              <span
                className={`font-extrabold ${
                  selectedMember.balance - offer.cost >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {selectedMember.balance - offer.cost} credits
              </span>
            </div>
          </div>

          {inlineError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-sm font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{inlineError}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setInlineError(null);
                setStep('slots');
              }}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Back
            </button>
            <motion.button
              type="button"
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              onClick={handleConfirm}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 hover:brightness-110 shadow-md transition-all"
            >
              Confirm Booking ({offer.cost} cr)
            </motion.button>
          </div>
        </div>
      )}

      {step === 'success' && confirmedBooking && (
        <div className="py-4 text-center space-y-4 relative overflow-hidden">
          <div className="relative inline-flex items-center justify-center w-20 h-20 mx-auto">
            {!reduceMotion &&
              CONFETTI_PIECES.map((c, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
                  animate={{
                    opacity: [1, 1, 0],
                    x: c.x,
                    y: c.y,
                    rotate: c.rot,
                    scale: 1,
                  }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  style={{ backgroundColor: c.color }}
                  className="absolute w-2.5 h-2.5 rounded-sm"
                />
              ))}

            <motion.div
              initial={reduceMotion ? { opacity: 0 } : { scale: 0 }}
              animate={reduceMotion ? { opacity: 1 } : { scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 border-2 border-emerald-500 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-lg"
            >
              <Check className="w-8 h-8 stroke-[3]" />
            </motion.div>
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Booking ID: {confirmedBooking.id}
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white pt-1">
              {offer.title}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {formatDateTime(confirmedBooking.startISO)} with {mentor?.name}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Keep Browsing
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToSessions();
              }}
              className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
            >
              View My Sessions
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
