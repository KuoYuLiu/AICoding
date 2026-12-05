import java.util.*;

public class Main {
    static String s;
    static int pos = 0;

    static long factor() {
        if (s.charAt(pos) == '(') {
            pos++;
            long v = expr();
            pos++;
            return v;
        }
        long v = 0;
        while (pos < s.length() && Character.isDigit(s.charAt(pos))) v = v * 10 + (s.charAt(pos++) - '0');
        return v;
    }

    static long term() {
        long v = factor();
        while (pos < s.length() && (s.charAt(pos) == '*' || s.charAt(pos) == '/')) {
            char op = s.charAt(pos++);
            long w = factor();
            v = op == '*' ? v * w : v / w;
        }
        return v;
    }

    static long expr() {
        long v = term();
        while (pos < s.length() && (s.charAt(pos) == '+' || s.charAt(pos) == '-')) {
            char op = s.charAt(pos++);
            long w = term();
            v = op == '+' ? v + w : v - w;
        }
        return v;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        s = sc.next();
        System.out.println(expr());
    }
}
