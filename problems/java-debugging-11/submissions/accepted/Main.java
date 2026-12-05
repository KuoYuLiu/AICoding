import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), count = 0;
        long sum = 0;
        for (int i = 1; i <= n; i++)
            if (i % 3 == 0 || i % 5 == 0) {
                sum += i;
                count++;
            }
        System.out.println(sum + " " + count);
    }
}
