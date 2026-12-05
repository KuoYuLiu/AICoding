import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            double x = sc.nextDouble();
            long r = x >= 0 ? (long) Math.floor(x + 0.5) : -(long) Math.floor(-x + 0.5);
            sb.append(i > 0 ? " " : "").append(r);
        }
        System.out.println(sb);
    }
}
