import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        String name = sc.next();
        if (name.equals("make")) {
            PrintWriter out = new PrintWriter(new FileWriter(name));
            out.println("made");
            out.close();
        }
        try {
            BufferedReader in = new BufferedReader(new FileReader(name));
            System.out.println(in.readLine());
            in.close();
        } catch (FileNotFoundException e) {
            System.out.println("cannot open " + name);
        }
    }
}
