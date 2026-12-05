import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), sum = 0;
        for (int i = 0; i < n; i++) sum += sc.nextInt();
        System.out.printf("%d %.2f%n", sum, (double) sum / n);
    }
}
