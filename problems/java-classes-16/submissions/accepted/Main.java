import java.util.*;

public class Main {
    static class Thermostat {
        private int temp = 20;

        boolean set(int t) {
            if (t < 10 || t > 30) return false;
            temp = t;
            return true;
        }

        boolean up() {
            return set(temp + 1);
        }

        boolean down() {
            return set(temp - 1);
        }

        int get() {
            return temp;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Thermostat th = new Thermostat();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            boolean ok = true;
            if (cmd.equals("set")) ok = th.set(sc.nextInt());
            else if (cmd.equals("up")) ok = th.up();
            else if (cmd.equals("down")) ok = th.down();
            else System.out.println(th.get());
            if (!ok) System.out.println("rejected");
        }
    }
}
