import java.util.*;

public class Main {
    static abstract class Expr {
        abstract long eval();
        abstract String show();
    }

    static class Num extends Expr {
        private long v;
        Num(long v) { this.v = v; }
        long eval() { return v; }
        String show() { return String.valueOf(v); }
    }

    static abstract class BinOp extends Expr {
        protected Expr left, right;

        BinOp(Expr left, Expr right) {
            this.left = left;
            this.right = right;
        }

        abstract String op();

        String show() {
            return "(" + left.show() + " " + op() + " " + right.show() + ")";
        }
    }

    static class Add extends BinOp {
        Add(Expr l, Expr r) { super(l, r); }
        String op() { return "+"; }
        long eval() { return left.eval() + right.eval(); }
    }

    static class Sub extends BinOp {
        Sub(Expr l, Expr r) { super(l, r); }
        String op() { return "-"; }
        long eval() { return left.eval() - right.eval(); }
    }

    static class Mul extends BinOp {
        Mul(Expr l, Expr r) { super(l, r); }
        String op() { return "*"; }
        long eval() { return left.eval() * right.eval(); }
    }

    static Expr parse(Scanner sc) {
        String t = sc.next();
        if (t.equals("+") || t.equals("-") || t.equals("*")) {
            Expr l = parse(sc);
            Expr r = parse(sc);
            if (t.equals("+")) return new Add(l, r);
            if (t.equals("-")) return new Sub(l, r);
            return new Mul(l, r);
        }
        return new Num(Long.parseLong(t));
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            Expr e = parse(sc);
            System.out.println(e.show() + " = " + e.eval());
        }
    }
}
