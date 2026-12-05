import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong(), x = 1;
        int k = 0;
        while (x <= n) {
            x *= 2;
            k++;
        }
        System.out.println(x + " " + k);
    }
}
