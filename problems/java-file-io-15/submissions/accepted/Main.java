import java.util.*;
import java.io.*;

public class Main {
    static ArrayList<String> readAll() throws IOException {
        ArrayList<String> rows = new ArrayList<>();
        if (!new File("students.txt").exists()) return rows;
        BufferedReader in = new BufferedReader(new FileReader("students.txt"));
        String line;
        while ((line = in.readLine()) != null) rows.add(line);
        in.close();
        return rows;
    }

    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            if (cmd.equals("add")) {
                PrintWriter out = new PrintWriter(new FileWriter("students.txt", true));
                out.println(sc.next() + " " + sc.next());
                out.close();
            } else if (cmd.equals("find")) {
                String id = sc.next(), ans = "not found";
                for (String row : readAll()) {
                    String[] p = row.split(" ");
                    if (p[0].equals(id)) {
                        ans = p[1];
                        break;
                    }
                }
                System.out.println(ans);
            } else {
                System.out.println(readAll().size());
            }
        }
    }
}
