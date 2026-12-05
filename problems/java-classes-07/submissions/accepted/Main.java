import java.util.*;

public class Main {
    static class Clock {
        private int total;

        Clock(int h, int m) {
            total = h * 60 + m;
        }

        void addMinutes(int k) {
            total = ((total + k) % 1440 + 1440) % 1440;
        }

        public String toString() {
            return String.format("%02d:%02d", total / 60, total % 60);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Clock c = new Clock(sc.nextInt(), sc.nextInt());
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            c.addMinutes(sc.nextInt());
            System.out.println(c);
        }
    }
}
