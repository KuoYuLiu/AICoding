import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long first = sc.nextLong(), second = 0;
        boolean has = false;
        for (int i = 1; i < n; i++) {
            long x = sc.nextLong();
            if (x > first) {
                second = first;
                first = x;
                has = true;
            } else if (x < first && (!has || x > second)) {
                second = x;
                has = true;
            }
        }
        System.out.println(has ? String.valueOf(second) : "none");
    }
}
