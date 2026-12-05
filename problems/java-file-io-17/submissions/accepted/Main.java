import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = Integer.parseInt(sc.nextLine().trim());
        PrintWriter out = new PrintWriter(new FileWriter("server.log"));
        for (int i = 0; i < n; i++) out.println(sc.nextLine());
        out.close();
        int info = 0, warn = 0, err = 0;
        BufferedReader in = new BufferedReader(new FileReader("server.log"));
        PrintWriter errs = new PrintWriter(new FileWriter("errors.log"));
        String line;
        while ((line = in.readLine()) != null) {
            String level = line.split(" ")[1];
            if (level.equals("INFO")) info++;
            else if (level.equals("WARN")) warn++;
            else {
                err++;
                errs.println(line);
            }
        }
        in.close();
        errs.close();
        System.out.println("INFO " + info + "\nWARN " + warn + "\nERROR " + err);
        BufferedReader back = new BufferedReader(new FileReader("errors.log"));
        boolean any = false;
        while ((line = back.readLine()) != null) {
            System.out.println(line);
            any = true;
        }
        back.close();
        if (!any) System.out.println("no errors");
    }
}
