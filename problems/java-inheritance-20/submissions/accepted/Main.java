import java.util.*;

public class Main {
    static abstract class Command {
        abstract boolean execute(Deque<Long> s);
        abstract void undo(Deque<Long> s);
    }

    static class Push extends Command {
        private long v;
        Push(long v) { this.v = v; }
        boolean execute(Deque<Long> s) { s.push(v); return true; }
        void undo(Deque<Long> s) { s.pop(); }
    }

    static class Pop extends Command {
        private long saved;
        boolean execute(Deque<Long> s) {
            if (s.isEmpty()) return false;
            saved = s.pop();
            return true;
        }
        void undo(Deque<Long> s) { s.push(saved); }
    }

    static abstract class Binary extends Command {
        private long a, b;
        abstract long apply(long a, long b);

        boolean execute(Deque<Long> s) {
            if (s.size() < 2) return false;
            b = s.pop();
            a = s.pop();
            s.push(apply(a, b));
            return true;
        }

        void undo(Deque<Long> s) {
            s.pop();
            s.push(a);
            s.push(b);
        }
    }

    static class Add extends Binary {
        long apply(long a, long b) { return a + b; }
    }

    static class Mul extends Binary {
        long apply(long a, long b) { return a * b; }
    }

    static class Dup extends Command {
        boolean execute(Deque<Long> s) {
            if (s.isEmpty()) return false;
            s.push(s.peek());
            return true;
        }
        void undo(Deque<Long> s) { s.pop(); }
    }

    static class Swap extends Command {
        boolean execute(Deque<Long> s) {
            if (s.size() < 2) return false;
            long top = s.pop(), second = s.pop();
            s.push(top);
            s.push(second);
            return true;
        }
        void undo(Deque<Long> s) { execute(s); }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Deque<Long> st = new ArrayDeque<>();
        Deque<Command> history = new ArrayDeque<>();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            if (cmd.equals("print")) {
                System.out.println(st.isEmpty() ? "empty" : String.valueOf(st.peek()));
                continue;
            }
            if (cmd.equals("undo")) {
                if (history.isEmpty()) System.out.println("nothing to undo");
                else history.pop().undo(st);
                continue;
            }
            Command c;
            if (cmd.equals("push")) c = new Push(sc.nextLong());
            else if (cmd.equals("pop")) c = new Pop();
            else if (cmd.equals("add")) c = new Add();
            else if (cmd.equals("mul")) c = new Mul();
            else if (cmd.equals("dup")) c = new Dup();
            else c = new Swap();
            if (c.execute(st)) history.push(c);
            else System.out.println("error");
        }
    }
}
