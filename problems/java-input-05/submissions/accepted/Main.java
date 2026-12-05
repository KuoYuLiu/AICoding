import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), sum = 0, x = 0;
        for (int i = 0; i < n; i++) {
            x = sc.nextInt();
            sum += x;
        }
        System.out.println(sum + " " + x);
    }
}
