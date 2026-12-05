import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = n; i >= 1; i--) sb.append(i).append(i > 1 ? " " : "");
        System.out.println(sb);
        System.out.println("Go!");
    }
}
