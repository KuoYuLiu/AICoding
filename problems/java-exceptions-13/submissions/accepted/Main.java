import java.util.*;

public class Main {
    static int[] data;
    static int size = 0;

    static void push(int x) {
        if (size == data.length) throw new IllegalStateException("stack full");
        data[size++] = x;
    }

    static int top() {
        if (size == 0) throw new IllegalStateException("stack empty");
        return data[size - 1];
    }

    static int pop() {
        int v = top();
        size--;
        return v;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        data = new int[sc.nextInt()];
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            try {
                if (cmd.equals("push")) push(sc.nextInt());
                else if (cmd.equals("pop")) System.out.println(pop());
                else System.out.println(top());
            } catch (IllegalStateException e) {
                System.out.println(e.getMessage());
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < size; i++) sb.append(i > 0 ? " " : "").append(data[i]);
        System.out.println(size == 0 ? "empty" : sb.toString());
    }
}
