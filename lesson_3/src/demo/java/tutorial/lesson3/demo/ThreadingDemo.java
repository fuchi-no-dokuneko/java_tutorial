package tutorial.lesson3.demo;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;

public final class ThreadingDemo {
    private ThreadingDemo() {
    }

    public static void main(String[] args) throws ExecutionException, InterruptedException {
        List<Integer> limits = List.of(8_000, 9_000, 10_000, 11_000);

        int sequential = 0;
        for (int limit : limits) {
            sequential += countPrimesUpTo(limit);
        }
        System.out.println("sequential prime count: " + sequential);

        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
            List<Future<Integer>> futures = new ArrayList<>();
            for (int limit : limits) {
                futures.add(pool.submit(() -> countPrimesUpTo(limit)));
            }
            int parallel = 0;
            for (Future<Integer> future : futures) {
                parallel += future.get();
            }
            System.out.println("fixed pool prime count: " + parallel);
        }

        CompletableFuture<String> pipeline = CompletableFuture
                .supplyAsync(() -> countPrimesUpTo(12_000))
                .thenApply(count -> "completable future result: " + count);
        System.out.println(pipeline.join());

        try (ExecutorService virtualThreads = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<String> message = virtualThreads.submit(() -> {
                Thread.sleep(20);
                return "virtual thread completed on " + Thread.currentThread();
            });
            System.out.println(message.get());
        }

        AtomicInteger safeCounter = new AtomicInteger();
        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
            List<Future<?>> futures = new ArrayList<>();
            for (int i = 0; i < 1_000; i++) {
                futures.add(pool.submit(safeCounter::incrementAndGet));
            }
            for (Future<?> future : futures) {
                future.get();
            }
        }
        System.out.println("atomic counter: " + safeCounter.get());
    }

    private static int countPrimesUpTo(int maxInclusive) {
        int count = 0;
        for (int candidate = 2; candidate <= maxInclusive; candidate++) {
            if (isPrime(candidate)) {
                count++;
            }
        }
        return count;
    }

    private static boolean isPrime(int value) {
        if (value < 2) {
            return false;
        }
        for (int divisor = 2; divisor * divisor <= value; divisor++) {
            if (value % divisor == 0) {
                return false;
            }
        }
        return true;
    }
}

