import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = 2; i <= n; i += 2) sb.append(i > 2 ? " " : "").append(i);
        System.out.println(sb);
    }
}
