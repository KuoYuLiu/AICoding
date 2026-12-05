import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int small = n * n * n;
        long big = (long) n * n * n;
        System.out.println(small != big ? "overflow" : String.valueOf(big));
    }
}
