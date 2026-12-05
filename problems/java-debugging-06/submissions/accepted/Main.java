import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), sum = 0, pos = 0;
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            sum += x;
            if (x > 0) pos++;
        }
        System.out.println(sum + " " + pos);
    }
}
