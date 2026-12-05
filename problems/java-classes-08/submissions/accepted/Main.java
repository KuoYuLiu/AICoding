import java.util.*;

public class Main {
    static class Ticket {
        static int created = 0;
        int id;
        String owner;

        Ticket(String owner) {
            created++;
            id = created;
            this.owner = owner;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            Ticket t = new Ticket(sc.next());
            System.out.println(t.id + " " + t.owner);
        }
        System.out.println("total " + Ticket.created);
    }
}
