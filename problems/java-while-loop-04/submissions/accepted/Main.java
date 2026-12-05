import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int m = sc.nextInt(), t = sc.nextInt(), total = 0, months = 0;
        while (total < t) {
            total += m;
            months++;
        }
        System.out.println(months);
    }
}
