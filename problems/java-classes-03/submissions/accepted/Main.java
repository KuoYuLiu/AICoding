import java.util.*;

public class Main {
    static class Counter {
        private int value = 0;

        void increment() {
            value++;
        }

        void decrement() {
            if (value > 0) value--;
        }

        void reset() {
            value = 0;
        }

        int getValue() {
            return value;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Counter c = new Counter();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            if (cmd.equals("inc")) c.increment();
            else if (cmd.equals("dec")) c.decrement();
            else if (cmd.equals("reset")) c.reset();
            else System.out.println(c.getValue());
        }
    }
}
