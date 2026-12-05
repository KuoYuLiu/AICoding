import java.util.*;

public class Main {
    static long evaluate(String line) {
        ArrayDeque<Long> st = new ArrayDeque<>();
        for (String tok : line.trim().split("\\s+")) {
            if (tok.isEmpty()) continue;
            if (tok.equals("+") || tok.equals("-") || tok.equals("*") || tok.equals("/")) {
                if (st.size() < 2) throw new IllegalStateException("stack underflow");
                long b = st.pop(), a = st.pop();
                if (tok.equals("/") && b == 0) throw new IllegalStateException("division by zero");
                st.push(tok.equals("+") ? a + b : tok.equals("-") ? a - b : tok.equals("*") ? a * b : a / b);
            } else {
                try {
                    st.push((long) Integer.parseInt(tok));
                } catch (NumberFormatException e) {
                    throw new IllegalStateException("bad token: " + tok);
                }
            }
        }
        if (st.size() != 1) throw new IllegalStateException(st.isEmpty() ? "stack underflow" : "too many values");
        return st.pop();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = Integer.parseInt(sc.nextLine().trim());
        for (int i = 0; i < q; i++) {
            try {
                System.out.println(evaluate(sc.nextLine()));
            } catch (IllegalStateException e) {
                System.out.println(e.getMessage());
            }
        }
    }
}
