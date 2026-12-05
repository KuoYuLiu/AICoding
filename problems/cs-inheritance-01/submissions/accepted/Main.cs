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

        public virtual string Sound() {
            return "...";
        }
    }

    class Dog : Animal {
        public Dog(string name) : base(name) {}
        public override string Sound() { return "woof"; }
    }

    class Cat : Animal {
        public Cat(string name) : base(name) {}
        public override string Sound() { return "meow"; }
    }

    class Cow : Animal {
        public Cow(string name) : base(name) {}
        public override string Sound() { return "moo"; }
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
            string kind = Next(), name = Next();
            Animal a;
            if (kind == "dog") a = new Dog(name);
            else if (kind == "cat") a = new Cat(name);
            else a = new Cow(name);
            Console.WriteLine(a.Name + " says " + a.Sound());
        }
    }
}
