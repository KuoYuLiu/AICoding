import java.util.*;

public class Main {
    static class ParkingLot {
        private final int cap;
        private final HashMap<String, Long> inside = new HashMap<>();
        private long revenue = 0;

        ParkingLot(int cap) {
            this.cap = cap;
        }

        String enter(String plate, long t) {
            if (inside.containsKey(plate)) return "duplicate";
            if (inside.size() >= cap) return "full";
            inside.put(plate, t);
            return "ok";
        }

        String leave(String plate, long t) {
            if (!inside.containsKey(plate)) return "not found";
            long minutes = t - inside.remove(plate);
            long hours = Math.max(1, (minutes + 59) / 60);
            revenue += hours * 30;
            return "fee " + hours * 30;
        }

        long getRevenue() {
            return revenue;
        }

        int parked() {
            return inside.size();
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        ParkingLot lot = new ParkingLot(sc.nextInt());
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next(), plate = sc.next();
            long t = sc.nextLong();
            System.out.println(cmd.equals("in") ? lot.enter(plate, t) : lot.leave(plate, t));
        }
        System.out.println("revenue " + lot.getRevenue());
        System.out.println("parked " + lot.parked());
    }
}
