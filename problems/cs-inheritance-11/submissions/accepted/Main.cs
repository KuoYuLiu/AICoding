using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Animal {
        public string Name;

        public Animal(string name) {
            Name = name;
        }

        public virtual string Kind() { return "animal"; }
        public virtual bool CanFly() { return false; }
        public virtual string Move() { return "walks"; }

        public string Describe() {
            return Name + " is " + Kind() + ", " + (CanFly() ? "can fly" : "cannot fly") + ", " + Move();
        }
    }

    class Bird : Animal {
        public Bird(string name) : base(name) {}
        public override string Kind() { return "bird"; }
        public override bool CanFly() { return true; }
        public override string Move() { return "flies"; }
    }

    class Penguin : Bird {
        public Penguin(string name) : base(name) {}
        public override string Kind() { return "penguin, a kind of " + base.Kind(); }
        public override bool CanFly() { return false; }
        public override string Move() { return "swims"; }
    }

    static string[] T;
    static int K;

    static string Next() {
        return T[K++];
    }

    static int NextInt() {
        return int.Parse(T[K++]);
    }

    static long NextLong() {
        return long.Parse(T[K++]);
    }

    static void Main()
    {
        T = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        K = 0;
        int n = NextInt();
        for (int i = 0; i < n; i++) {
            string type = Next(), name = Next();
            Animal a;
            if (type == "bird") a = new Bird(name);
            else if (type == "penguin") a = new Penguin(name);
            else a = new Animal(name);
            Console.WriteLine(a.Describe());
        }
    }
}
