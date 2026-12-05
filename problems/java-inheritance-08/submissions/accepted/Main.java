import java.util.*;

public class Main {
    static class Counter {
        protected long count = 0;

        void increment() {
            count++;
        }

        long get() {
            return count;
        }
    }

    static class DoubleCounter extends Counter {
        @Override
        void increment() {
            count += 2;
        }
    }

    static class StepCounter extends Counter {
        private int step;

        StepCounter(int step) {
            this.step = step;
        }

        @Override
        void increment() {
            count += step;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String kind = sc.next();
            Counter c;
            if (kind.equals("basic")) c = new Counter();
            else if (kind.equals("double")) c = new DoubleCounter();
            else c = new StepCounter(sc.nextInt());
            int k = sc.nextInt();
            for (int j = 0; j < k; j++) c.increment();
            System.out.println(c.get());
        }
    }
}
