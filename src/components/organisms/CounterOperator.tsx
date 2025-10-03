"use client";

import React, { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import Card from "../atoms/Card";
import Button from "../atoms/Button";
import Select from "../atoms/Select";
import CurrentQueueDisplay from "../molecules/CurrentQueueDisplay";

import { ICounter } from "@/interfaces/services/counter.interface";
import { ICurrentQueuesResponse } from "@/interfaces/services/queue.interface";

import { useGetCounters } from "@/services/counter/wrapper.service";
import {
  useGetCurrentQueues,
  useNextQueue,
  useSkipQueue,
  useServeQueue,
} from "@/services/queue/wrapper.service";

interface CounterOperatorProps {
  className?: string;
}

const CounterOperator: React.FC<CounterOperatorProps> = ({ className }) => {
  const queryClient = useQueryClient();

  const [selectedCounter, setSelectedCounter] = useState<ICounter | null>(null);
  const [currentQueue, setCurrentQueue] =
    useState<ICurrentQueuesResponse | null>(null);

  /* ===== Ambil daftar counter aktif ===== */
  const { data: countersResp } = useGetCounters();
  const activeCounters: ICounter[] =
    countersResp?.data?.filter((c: ICounter) => c.isActive) ?? [];

  /* ===== Ambil antrian saat ini ===== */
  const {
    data: currentQueuesResp,
    refetch: refetchCurrentQueues,
    isFetching: fetchingCurrent,
  } = useGetCurrentQueues();

  /* ===== Mutasi next, skip & serve queue ===== */
  const { mutate: nextQueue, isPending: loadingNext } = useNextQueue();
  const { mutate: skipQueue, isPending: loadingSkip } = useSkipQueue();
  const { mutate: serveQueue, isPending: loadingServe } = useServeQueue();

  // Update currentQueue setiap kali data antrian/selectedCounter berubah
  useEffect(() => {
    if (!selectedCounter || !currentQueuesResp?.data) {
      setCurrentQueue(null);
      return;
    }
    const currQueue = currentQueuesResp.data.find(
      (counter) => counter.id === selectedCounter.id
    );
    setCurrentQueue(currQueue ?? null);
  }, [selectedCounter, currentQueuesResp]);

  const handleCounterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const counter = activeCounters.find(
      (c) => c.id.toString() === e.target.value
    );
    setSelectedCounter(counter || null);
    setCurrentQueue(null);
  };

  const handleNextQueue = () => {
    if (!selectedCounter) return;
    nextQueue(
      { counter_id: selectedCounter.id },
      {
        onSuccess: async () => {
          await refetchCurrentQueues();
          await queryClient.invalidateQueries();
        },
        onError: () => toast.error("Gagal memanggil antrian berikutnya"),
      }
    );
  };

  const handleSkipQueue = () => {
    if (!selectedCounter || !currentQueue) return;
    skipQueue(
      { counter_id: selectedCounter.id },
      {
        onSuccess: async () => {
          await refetchCurrentQueues();
          await queryClient.invalidateQueries();
        },
        onError: () => toast.error("Gagal melewati antrian"),
      }
    );
  };

  const handleServeQueue = () => {
    if (!selectedCounter || !currentQueue) return;
    serveQueue(
      { counter_id: selectedCounter.id },
      {
        onSuccess: async () => {
          await refetchCurrentQueues();
          await queryClient.invalidateQueries();
        },
        onError: () => toast.error("Gagal melayani antrian"),
      }
    );
  };

  return (
    <div className={className}>
      <Card className="mb-6">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
          OPERATOR COUNTER
        </h2>
        <p className="text-center text-gray-600 mb-6">
          Panel untuk operator counter melayani antrian pengunjung
        </p>

        <Select
          label="Pilih Counter"
          fullWidth
          options={[
            { value: "", label: "Pilih Counter", disabled: true },
            ...activeCounters.map((counter) => ({
              value: counter.id.toString(),
              label: counter.name,
              disabled: false,
            })),
          ]}
          value={selectedCounter?.id?.toString() ?? ""}
          onChange={handleCounterChange}
        />
      </Card>

      {selectedCounter ? (
        <div className="space-y-6">
          {currentQueue ? (
            <CurrentQueueDisplay
              counterName={selectedCounter.name}
              queueNumber={currentQueue.currentQueue}
              status={currentQueue.status}
            />
          ) : fetchingCurrent ? (
            <Card variant="outline" className="text-center py-8 text-gray-500">
              Memuat antrian saat ini...
            </Card>
          ) : (
            <Card variant="outline" className="text-center py-8 text-gray-500">
              Belum ada antrian saat ini
            </Card>
          )}

          <div className="flex gap-4 flex-wrap">
            {/* Jika belum ada queue atau statusnya RELEASED/RESET → hanya tombol panggil */}
            {!currentQueue ||
            currentQueue.status === "SERVED" ||
            currentQueue.status === "RELEASED" ||
            currentQueue.status === "SKIPPED" ||
            currentQueue.status === "RESET" ? (
              <Button
                fullWidth
                leftIcon={
                  <span className="material-symbols-outlined">
                    arrow_forward
                  </span>
                }
                onClick={handleNextQueue}
                isLoading={loadingNext}
                disabled={loadingNext}
              >
                Panggil Antrian Berikutnya
              </Button>
            ) : (
              <>
                {/* Kalau sudah dipanggil → muncul Lewati & Layani */}
                {currentQueue.status === "CALLED" && (
                  <>
                    <Button
                      fullWidth
                      variant="danger"
                      leftIcon={
                        <span className="material-symbols-outlined">
                          skip_next
                        </span>
                      }
                      onClick={handleSkipQueue}
                      isLoading={loadingSkip}
                      disabled={loadingSkip}
                    >
                      Lewati Antrian
                    </Button>

                    <Button
                      fullWidth
                      variant="success"
                      leftIcon={
                        <span className="material-symbols-outlined">done</span>
                      }
                      onClick={handleServeQueue}
                      isLoading={loadingServe}
                      disabled={loadingServe}
                    >
                      Layani Antrian
                    </Button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        <Card variant="outline" className="text-center py-8 text-gray-500">
          Silahkan pilih counter untuk mulai melayani antrian
        </Card>
      )}
    </div>
  );
};

export default CounterOperator;
