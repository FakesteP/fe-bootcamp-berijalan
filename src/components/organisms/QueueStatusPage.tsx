"use client";

import React, { useState } from "react";
import Button from "../atoms/Button";
import Card from "../atoms/Card";
import Input from "../atoms/Input";
import QueueCard from "../molecules/QueueCard";
import {
  useSearchQueue,
  useReleaseQueue,
} from "@/services/queue/wrapper.service";
import { IQueue } from "@/interfaces/services/queue.interface";

interface QueueStatusCheckerProps {
  className?: string;
}

const QueueStatusChecker: React.FC<QueueStatusCheckerProps> = ({
  className,
}) => {
  const [queueNumber, setQueueNumber] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // ✅ useQuery untuk pencarian
  const {
    data: searchResult,
    isLoading: isSearching,
    error: searchError,
    refetch,
  } = useSearchQueue(searchQuery);

  const { mutate: releaseQueue, isPending: isReleasing } = useReleaseQueue();

  // ✅ Extract hasil search
  const queueResults = searchResult?.data || [];
  const isMultipleResults = queueResults.length > 1;
  const singleQueue = queueResults.length === 1 ? queueResults[0] : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!queueNumber.trim()) {
      return;
    }

    setHasSearched(true);
    setSearchQuery(queueNumber);

    // ✅ Trigger refetch dengan query baru
    setTimeout(() => {
      refetch();
    }, 100);
  };

  const handleReleaseQueue = (queue: IQueue) => {
    const isConfirmed = window.confirm(
      `Apakah Anda yakin ingin melepas nomor antrian ${queue.queueNumber}?`
    );
    if (!isConfirmed) return;

    const counterId = queue.counter?.id;
    if (!counterId) return;

    releaseQueue(
      {
        counter_id: counterId,
        queueNumber: queue.queueNumber,
      },
      {
        onSuccess: (result) => {
          if (result?.status) {
            refetch();
          }
        },
      }
    );
  };

  const resetSearch = () => {
    setQueueNumber("");
    setSearchQuery("");
    setHasSearched(false);
  };

  // ✅ Group queues by status
  const groupedQueues = queueResults.reduce(
    (acc, queue) => {
      if (!acc[queue.status]) {
        acc[queue.status] = [];
      }
      acc[queue.status].push(queue);
      return acc;
    },
    {} as Record<string, IQueue[]>
  );

  return (
    <div className={className}>
      <Card className="mb-6">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
          Cek Status Antrian
        </h2>
        <p className="text-center text-gray-600 mb-6">
          Masukkan nomor antrian atau nama counter untuk memeriksa status
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nomor Antrian / Nama Counter"
            placeholder="Contoh: 001, A001, atau 'Loket Pendaftaran B'"
            value={queueNumber}
            onChange={(e) => setQueueNumber(e.target.value)}
            fullWidth
            disabled={isSearching}
          />

          <div className="flex gap-2">
            <Button
              type="submit"
              fullWidth
              isLoading={isSearching}
              disabled={isSearching || !queueNumber.trim()}
              leftIcon={
                <span className="material-symbols-outlined">search</span>
              }
            >
              {isSearching ? "Mencari..." : "Cari Status"}
            </Button>

            {hasSearched && (
              <Button
                type="button"
                variant="outline"
                onClick={resetSearch}
                disabled={isSearching}
              >
                Reset
              </Button>
            )}
          </div>
        </form>
      </Card>

      {/* Hasil Pencarian */}
      {hasSearched && (
        <>
          {queueResults.length > 0 ? (
            <div className="space-y-6">
              {/* Header untuk multiple results */}
              {isMultipleResults && (
                <Card className="!bg-blue-50 !border-blue-200">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-blue-600">
                      info
                    </span>
                    <div>
                      <h3 className="font-semibold text-blue-900">
                        Ditemukan {queueResults.length} antrian untuk `
                        {searchQuery}`
                      </h3>
                    </div>
                  </div>
                </Card>
              )}

              {/* Single Queue Result */}
              {singleQueue && (
                <div className="space-y-4">
                  <QueueCard queue={singleQueue} />

                  {singleQueue.status === "CLAIMED" && (
                    <Button
                      variant="danger"
                      fullWidth
                      onClick={() => handleReleaseQueue(singleQueue)}
                      isLoading={isReleasing}
                      disabled={isReleasing}
                      leftIcon={
                        <span className="material-symbols-outlined">
                          exit_to_app
                        </span>
                      }
                    >
                      {isReleasing ? "Memproses..." : "Lepaskan Nomor Antrian"}
                    </Button>
                  )}
                </div>
              )}

              {/* Multiple Queue Results - Grouped by Status */}
              {isMultipleResults && (
                <div className="space-y-6">
                  {Object.entries(groupedQueues).map(([status, queues]) => (
                    <div key={status}>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined">
                          {status === "CLAIMED"
                            ? "timer"
                            : status === "CALLED"
                              ? "supervisor_account"
                              : status === "RELEASED"
                                ? "task_alt"
                                : "skip_next"}
                        </span>
                        {status === "CLAIMED"
                          ? "Menunggu"
                          : status === "CALLED"
                            ? "Sedang Dilayani"
                            : status === "RELEASED"
                              ? "Dilepaskan"
                              : status === "Served"
                                ? "Sudah Dilayani"
                                : "Dilewati"}
                        <span className="text-sm bg-gray-200 px-2 py-1 rounded-full">
                          {queues.length}
                        </span>
                      </h3>

                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {queues.map((queue) => (
                          <div key={queue.id} className="space-y-2">
                            <QueueCard queue={queue} />

                            {queue.status === "CLAIMED" && (
                              <Button
                                size="sm"
                                variant="danger"
                                fullWidth
                                onClick={() => handleReleaseQueue(queue)}
                                isLoading={isReleasing}
                                disabled={isReleasing}
                                leftIcon={
                                  <span className="material-symbols-outlined text-sm">
                                    exit_to_app
                                  </span>
                                }
                              >
                                Lepaskan
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : !isSearching && searchResult ? (
            <Card variant="outline" className="text-center py-6 text-gray-500">
              <span className="material-symbols-outlined text-4xl mb-2 block">
                search_off
              </span>
              Tidak ditemukan hasil untuk <strong>`{searchQuery}`</strong>
              <p className="text-sm mt-2">
                Pastikan nomor antrian atau nama counter yang Anda masukkan
                benar.
              </p>
            </Card>
          ) : null}

          {searchError && (
            <Card variant="outline" className="text-center py-6 text-red-500">
              <span className="material-symbols-outlined text-4xl mb-2 block">
                error
              </span>
              Terjadi kesalahan saat mencari antrian.
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default QueueStatusChecker;
