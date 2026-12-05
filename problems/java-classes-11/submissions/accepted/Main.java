import java.util.*;

public class Main {
    static class Stats {
        private ArrayList<Long> data = new ArrayList<>();

        void add(long x) {
            data.add(x);
        }

        int count() {
            return data.size();
        }

        double mean() {
            long s = 0;
            for (long x : data) s += x;
            return (double) s / data.size();
        }

        long max() {
            return Collections.max(data);
        }

        long min() {
            return Collections.min(data);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Stats st = new Stats();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            if (sc.next().equals("add")) st.add(sc.nextLong());
            else if (st.count() == 0) System.out.println("no data");
            else System.out.printf("%d %.2f %d %d%n", st.count(), st.mean(), st.max(), st.min());
        }
    }
}
