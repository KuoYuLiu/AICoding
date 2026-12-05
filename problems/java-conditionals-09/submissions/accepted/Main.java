import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int k = sc.nextInt();
        double fee = 0;
        if (k > 500) { fee += (k - 500) * 3.9; k = 500; }
        if (k > 330) { fee += (k - 330) * 2.9; k = 330; }
        if (k > 120) { fee += (k - 120) * 2.1; k = 120; }
        fee += k * 1.6;
        System.out.printf("%.2f%n", fee);
    }
}
