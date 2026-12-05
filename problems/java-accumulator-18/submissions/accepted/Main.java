import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long bal = 0, low = 0;
        int idx = 0, firstNeg = 0;
        while (true) {
            String op = sc.next();
            if (op.equals("end")) break;
            long amt = sc.nextLong();
            idx++;
            bal += op.equals("+") ? amt : -amt;
            if (bal < low) low = bal;
            if (bal < 0 && firstNeg == 0) firstNeg = idx;
        }
        System.out.println(bal + "\n" + low + "\n" + firstNeg);
    }
}
