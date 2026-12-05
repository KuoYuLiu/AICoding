import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        char[] st = new char[s.length()];
        int top = 0;
        boolean ok = true;
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') st[top++] = c;
            else {
                char want = c == ')' ? '(' : c == ']' ? '[' : '{';
                if (top == 0 || st[top - 1] != want) {
                    ok = false;
                    break;
                }
                top--;
            }
        }
        System.out.println(ok && top == 0 ? "yes" : "no");
    }
}
