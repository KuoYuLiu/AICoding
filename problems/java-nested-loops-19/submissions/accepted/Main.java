import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long ways = 0;
        for (int a = 0; a * 50 <= n; a++)
            for (int b = 0; a * 50 + b * 10 <= n; b++)
                for (int c = 0; a * 50 + b * 10 + c * 5 <= n; c++)
                    ways++;
        System.out.println(ways);
    }
}
