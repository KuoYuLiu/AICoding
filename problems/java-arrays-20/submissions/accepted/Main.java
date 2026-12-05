import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), top = 0;
        int[] st = new int[n];
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            if (top > 0 && st[top - 1] == x) top--;
            else st[top++] = x;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < top; i++) sb.append(st[i]).append(i + 1 < top ? " " : "");
        System.out.println(top == 0 ? "empty" : sb.toString());
    }
}
