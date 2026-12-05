import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long cx = sc.nextLong(), cy = sc.nextLong(), r = sc.nextLong();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            long x = sc.nextLong(), y = sc.nextLong();
            long d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
            System.out.println(d < r * r ? "inside" : d == r * r ? "on" : "outside");
        }
    }
}
