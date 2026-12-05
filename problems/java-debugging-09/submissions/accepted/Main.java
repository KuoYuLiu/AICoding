import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long sum = 0;
        for (int i = 0; i < n; i++) sum += sc.nextInt();
        if (n == 0) System.out.println("no data");
        else System.out.printf("%.2f%n", (double) sum / n);
    }
}
